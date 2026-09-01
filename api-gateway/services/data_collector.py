"""MusiStash AI Data Collection Agent (v2: robust pipeline).

Designed to be extended by future AI scraping agents. All data flows
through validation, deduplication, and quality scoring before storage.

Pipeline stages:
  1. Collect — pull raw data from sources (Spotify, future scrapers)
  2. Validate — check data integrity, required fields, type safety
  3. Deduplicate — one snapshot per artist per day
  4. Score — assign quality score based on completeness
  5. Store — persist to knowledge DB with full provenance
  6. Aggregate — recalculate benchmarks and patterns from new data
"""

import uuid
import math
import asyncio
import hashlib
from datetime import date, datetime, timedelta
from typing import Optional

from sqlalchemy import select, func, and_, text
from sqlalchemy.ext.asyncio import AsyncSession

from models.database import async_session, ArtistProfile
from models.knowledge_db import (
    ArtistIntelligence, MarketBenchmark, SuccessPattern, TrainingData,
)
from services import spotify_client, cache


def _id() -> str:
    return str(uuid.uuid4())


def _dedup_key(spotify_id: str, dt: date) -> str:
    return hashlib.sha256(f"{spotify_id}:{dt.isoformat()}".encode()).hexdigest()[:20]


# ── Validation ─────────────────────────────────────────────────────────

def _validate_artist_data(data: dict) -> tuple[bool, str]:
    """Validate raw artist data before storage. Returns (valid, reason)."""
    if not data.get("name") or not data["name"].strip():
        return False, "missing_name"
    if not data.get("spotify_id"):
        return False, "missing_spotify_id"
    followers = data.get("followers")
    if followers is not None and (not isinstance(followers, (int, float)) or followers < 0):
        return False, "invalid_followers"
    popularity = data.get("popularity")
    if popularity is not None and (not isinstance(popularity, (int, float)) or not (0 <= popularity <= 100)):
        return False, "invalid_popularity"
    return True, "ok"


def _quality_score(data: dict) -> float:
    """Assign quality score 0–1 based on data completeness."""
    score = 0.2
    if data.get("followers") and data["followers"] > 0:
        score += 0.2
    if data.get("popularity") and data["popularity"] > 0:
        score += 0.15
    if data.get("genres") and len(data["genres"]) > 0:
        score += 0.15
    if data.get("image_url"):
        score += 0.05
    if data.get("name") and len(data["name"]) > 1:
        score += 0.1
    if data.get("spotify_id"):
        score += 0.15
    return min(score, 1.0)


def _infer_stage(followers: int) -> str:
    if followers >= 1_000_000:
        return "major"
    if followers >= 100_000:
        return "established"
    if followers >= 10_000:
        return "developing"
    if followers >= 1_000:
        return "emerging"
    return "undiscovered"


# ── Spotify Trending Collector ─────────────────────────────────────────

async def collect_spotify_trending() -> dict:
    """Collect trending artists from Spotify across all major genres."""
    if not spotify_client.is_configured():
        return {"status": "skipped", "reason": "Spotify not configured"}

    genres_to_track = [
        "pop", "hip hop", "r&b", "rock", "indie", "electronic",
        "country", "latin", "afrobeats", "k-pop", "jazz", "metal",
    ]

    collected = 0
    skipped = 0
    failed = 0

    for genre in genres_to_track:
        try:
            artists = await _search_genre_artists(genre, limit=20)
            for artist_data in artists:
                valid, reason = _validate_artist_data(artist_data)
                if not valid:
                    skipped += 1
                    continue

                stored = await _store_artist_snapshot(artist_data, genre)
                if stored:
                    collected += 1
                else:
                    skipped += 1
            await asyncio.sleep(0.3)
        except Exception:
            failed += 1
            continue

    return {
        "status": "completed",
        "artists_collected": collected,
        "skipped": skipped,
        "failed_genres": failed,
        "genres_searched": len(genres_to_track),
    }


async def _search_genre_artists(genre: str, limit: int = 20) -> list[dict]:
    """Search Spotify for artists in a genre."""
    from services.spotify_client import _api_get

    try:
        data = await _api_get(
            "/search",
            {"q": f"genre:{genre}", "type": "artist", "limit": limit},
        )
        items = data.get("artists", {}).get("items", [])
        return [
            {
                "spotify_id": a["id"],
                "name": a["name"],
                "followers": a.get("followers", {}).get("total", 0),
                "popularity": a.get("popularity", 0),
                "genres": a.get("genres", []),
                "image_url": a["images"][0]["url"] if a.get("images") else None,
            }
            for a in items
        ]
    except Exception:
        return []


async def _store_artist_snapshot(artist: dict, source_genre: str) -> bool:
    """Store a validated, deduplicated artist intelligence snapshot."""
    try:
        dedup = _dedup_key(artist["spotify_id"], date.today())

        async with async_session() as session:
            existing = await session.execute(
                select(ArtistIntelligence).where(
                    and_(
                        ArtistIntelligence.spotify_id == artist["spotify_id"],
                        ArtistIntelligence.snapshot_date == date.today(),
                    )
                )
            )
            if existing.scalar_one_or_none():
                return False

            quality = _quality_score(artist)

            snapshot = ArtistIntelligence(
                id=dedup + "-" + _id()[:8],
                artist_name=artist["name"],
                spotify_id=artist["spotify_id"],
                snapshot_date=date.today(),
                followers=artist["followers"],
                popularity=artist["popularity"],
                genre_primary=source_genre,
                genres_json=artist["genres"],
                career_stage=_infer_stage(artist["followers"] or 0),
                market_region="global",
                market_fit_score=quality,
                raw_data_json={
                    "source": "spotify_trending",
                    "collected_at": datetime.utcnow().isoformat(),
                    "raw": artist,
                },
            )
            session.add(snapshot)
            await session.commit()
            return True
    except Exception:
        return False


# ── Genre Benchmark Calculator ─────────────────────────────────────────

async def calculate_genre_benchmarks() -> dict:
    """Calculate percentile benchmarks per genre from collected data."""
    updated = 0

    try:
        async with async_session() as session:
            genres_result = await session.execute(
                select(ArtistIntelligence.genre_primary)
                .distinct()
                .where(ArtistIntelligence.genre_primary.isnot(None))
            )
            genres = [r[0] for r in genres_result.fetchall()]

        for genre in genres:
            for metric in ["followers", "popularity"]:
                benchmarks = await _calc_percentiles(genre, metric)
                if benchmarks:
                    await _store_benchmark(genre, metric, benchmarks)
                    updated += 1

        await cache.cache_clear("ai")

    except Exception:
        pass

    return {"status": "completed", "benchmarks_updated": updated}


async def _calc_percentiles(genre: str, metric: str) -> Optional[dict]:
    column_map = {
        "followers": ArtistIntelligence.followers,
        "popularity": ArtistIntelligence.popularity,
        "monthly_listeners": ArtistIntelligence.monthly_listeners,
    }
    col = column_map.get(metric)
    if not col:
        return None

    try:
        async with async_session() as session:
            latest_date = await session.scalar(
                select(func.max(ArtistIntelligence.snapshot_date)).where(
                    func.lower(ArtistIntelligence.genre_primary) == genre.lower()
                )
            )
            if not latest_date:
                return None

            result = await session.execute(
                select(col).where(
                    and_(
                        func.lower(ArtistIntelligence.genre_primary) == genre.lower(),
                        ArtistIntelligence.snapshot_date == latest_date,
                        col.isnot(None),
                    )
                ).order_by(col)
            )
            values = [r[0] for r in result.fetchall()]

        if len(values) < 5:
            return None

        n = len(values)
        return {
            "percentile_25": values[int(n * 0.25)],
            "percentile_50": values[int(n * 0.50)],
            "percentile_75": values[int(n * 0.75)],
            "percentile_90": values[int(n * 0.90)],
            "percentile_99": values[min(int(n * 0.99), n - 1)],
            "sample_size": n,
            "mean": sum(values) / n,
        }

    except Exception:
        return None


async def _store_benchmark(genre: str, metric: str, data: dict) -> None:
    try:
        async with async_session() as session:
            existing = await session.execute(
                select(MarketBenchmark).where(
                    and_(
                        func.lower(MarketBenchmark.genre) == genre.lower(),
                        MarketBenchmark.metric_name == metric,
                    )
                )
            )
            row = existing.scalar_one_or_none()

            if row:
                row.percentile_25 = data["percentile_25"]
                row.percentile_50 = data["percentile_50"]
                row.percentile_75 = data["percentile_75"]
                row.percentile_90 = data["percentile_90"]
                row.percentile_99 = data["percentile_99"]
                row.metric_value = data["mean"]
                row.sample_size = data["sample_size"]
                row.calculated_at = datetime.utcnow()
            else:
                benchmark = MarketBenchmark(
                    id=_id(),
                    genre=genre,
                    region="global",
                    metric_name=metric,
                    metric_value=data["mean"],
                    percentile_25=data["percentile_25"],
                    percentile_50=data["percentile_50"],
                    percentile_75=data["percentile_75"],
                    percentile_90=data["percentile_90"],
                    percentile_99=data["percentile_99"],
                    sample_size=data["sample_size"],
                )
                session.add(benchmark)

            await session.commit()
    except Exception:
        pass


# ── Success Pattern Identifier ─────────────────────────────────────────

async def identify_success_patterns() -> dict:
    """Find artists with outsized growth relative to their genre peers."""
    patterns_found = 0

    try:
        async with async_session() as session:
            result = await session.execute(
                text("""
                    SELECT artist_name, genre_primary,
                           MIN(followers) AS first_followers,
                           MAX(followers) AS last_followers,
                           MIN(popularity) AS first_pop,
                           MAX(popularity) AS last_pop,
                           COUNT(*) AS snapshots
                    FROM artist_intelligence
                    WHERE followers IS NOT NULL
                      AND genre_primary IS NOT NULL
                    GROUP BY artist_name, genre_primary
                    HAVING COUNT(*) >= 3
                       AND MAX(followers) > MIN(followers) * 2
                    ORDER BY (MAX(followers)::float / GREATEST(MIN(followers), 1)) DESC
                    LIMIT 50
                """)
            )
            breakouts = result.fetchall()

        for row in breakouts:
            name, genre, first_f, last_f, first_p, last_p, snaps = row
            growth_mult = last_f / max(first_f, 1)

            pattern = SuccessPattern(
                id=_id(),
                pattern_name=f"Breakout: {name}",
                pattern_type="growth_breakout",
                artist_profile_json={
                    "name": name,
                    "genre": genre,
                    "initial_followers": first_f,
                    "final_followers": last_f,
                    "growth_multiple": round(growth_mult, 2),
                },
                market_conditions_json={"genre": genre},
                success_metric="follower_growth_multiple",
                success_value=growth_mult,
                confidence=min(snaps / 10, 1.0),
                sample_size=snaps,
            )

            async with async_session() as session:
                session.add(pattern)
                await session.commit()
            patterns_found += 1

    except Exception:
        pass

    return {"status": "completed", "patterns_found": patterns_found}


# ── Training Stats ─────────────────────────────────────────────────────

async def get_training_stats() -> dict:
    try:
        async with async_session() as session:
            intel_count = await session.scalar(
                select(func.count(ArtistIntelligence.id))
            ) or 0
            benchmark_count = await session.scalar(
                select(func.count(MarketBenchmark.id))
            ) or 0
            pattern_count = await session.scalar(
                select(func.count(SuccessPattern.id))
            ) or 0
            training_count = await session.scalar(
                select(func.count(TrainingData.id))
            ) or 0
            unique_artists = await session.scalar(
                select(func.count(func.distinct(ArtistIntelligence.artist_name)))
            ) or 0
            genres_tracked = await session.scalar(
                select(func.count(func.distinct(ArtistIntelligence.genre_primary)))
            ) or 0
            avg_quality = await session.scalar(
                select(func.avg(TrainingData.quality_score))
            ) or 0

        return {
            "artist_snapshots": intel_count,
            "unique_artists": unique_artists,
            "genres_tracked": genres_tracked,
            "market_benchmarks": benchmark_count,
            "success_patterns": pattern_count,
            "training_examples": training_count,
            "avg_quality": round(float(avg_quality), 3) if avg_quality else 0,
            "knowledge_health": "excellent" if training_count > 500 else (
                "good" if training_count > 100 else (
                    "building" if training_count > 0 else "empty"
                )
            ),
        }
    except Exception:
        return {"status": "error"}


# ── Full Collection Run ────────────────────────────────────────────────

async def run_full_collection() -> dict:
    """Run all data collectors. Call this daily via cron or manually."""
    results = {}
    results["trending"] = await collect_spotify_trending()
    results["benchmarks"] = await calculate_genre_benchmarks()
    results["patterns"] = await identify_success_patterns()
    results["stats"] = await get_training_stats()
    return results
