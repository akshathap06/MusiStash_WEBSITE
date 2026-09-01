"""MusiStash AI Discovery Agent — autonomous artist crawler.

Discovers and profiles artists through multiple strategies:
  1. Genre sweep — searches Spotify across 50+ genre terms
  2. Related artist crawl — follows the related-artists graph from known artists
  3. New releases — scrapes Spotify's new releases for fresh artists
  4. Playlist mining — pulls artists from popular editorial playlists
  5. Deep genre dive — uses sub-genre and mood terms to find niche artists
  6. Career stage fill — targets undiscovered/emerging artists specifically

Each discovered artist goes through the full validation pipeline before
storage. The agent tracks its own progress and avoids re-processing
artists already in the knowledge DB within the last 7 days.

Designed to run on a schedule (daily/hourly) or triggered manually.
"""

import uuid
import asyncio
import logging
from datetime import date, datetime, timedelta
from typing import Optional

from sqlalchemy import select, func, and_

from sqlalchemy import and_

from models.database import async_session
from models.knowledge_db import ArtistIntelligence, TrainingData, DiscoveryQueue
from services import spotify_client, cache
from services.data_collector import (
    _validate_artist_data, _quality_score, _infer_stage,
    _store_artist_snapshot, calculate_genre_benchmarks,
    identify_success_patterns,
)

logger = logging.getLogger("discovery_agent")

_agent_state = {
    "running": False,
    "last_run": None,
    "last_result": None,
    "runs_completed": 0,
}


def _id() -> str:
    return str(uuid.uuid4())


# ── Genre Catalogs ─────────────────────────────────────────────────────

GENRE_SEARCH_TERMS = [
    "pop", "hip hop", "rap", "r&b", "rock", "indie", "alternative",
    "electronic", "edm", "house", "techno", "country", "latin",
    "reggaeton", "afrobeats", "k-pop", "j-pop", "jazz", "metal",
    "punk", "folk", "classical", "blues", "soul", "funk", "gospel",
    "dancehall", "amapiano", "drill", "trap", "lo-fi", "phonk",
    "hyperpop", "bedroom pop", "dream pop", "shoegaze", "emo",
    "grunge", "ska", "reggae", "bossa nova", "flamenco", "cumbia",
    "corridos", "afrobeat", "highlife", "grime", "garage",
    "jersey club", "synthwave", "vaporwave", "ambient",
]

MOOD_SEARCH_TERMS = [
    "chill", "party", "workout", "sad", "happy", "romantic",
    "dark", "aggressive", "uplifting", "nostalgic", "ethereal",
]

PLAYLIST_CATEGORIES = [
    "toplists", "hiphop", "pop", "country", "latin", "rock",
    "rnb", "indie_alt", "electronic", "focus", "wellness",
]

SEARCH_QUERIES_FOR_EMERGING = [
    "new artist 2025", "new artist 2026", "underground",
    "rising artist", "debut single", "first release",
    "bedroom producer", "independent artist", "unsigned",
    "new music friday", "fresh finds",
]


# ── Discovery Strategies ──────────────────────────────────────────────

async def _get_known_spotify_ids() -> set[str]:
    """Get Spotify IDs already in the DB (7-day window) or pending in queue."""
    ids: set[str] = set()
    try:
        cutoff = date.today() - timedelta(days=7)
        async with async_session() as session:
            db_result = await session.execute(
                select(ArtistIntelligence.spotify_id)
                .where(
                    and_(
                        ArtistIntelligence.spotify_id.isnot(None),
                        ArtistIntelligence.snapshot_date >= cutoff,
                    )
                )
                .distinct()
            )
            ids.update(r[0] for r in db_result.fetchall())

            q_result = await session.execute(
                select(DiscoveryQueue.spotify_id)
                .where(
                    and_(
                        DiscoveryQueue.spotify_id.isnot(None),
                        DiscoveryQueue.status == "pending",
                    )
                )
                .distinct()
            )
            ids.update(r[0] for r in q_result.fetchall())
    except Exception:
        pass
    return ids


async def _discover_by_genre(genre: str, limit: int = 50) -> list[dict]:
    """Search Spotify for artists in a genre using multiple query patterns and offsets."""
    from services.spotify_client import _api_get

    artists = {}
    queries = [
        f"genre:{genre}",
        f"genre:{genre} year:2024-2026",
        f"genre:{genre} tag:new",
        genre,
        f"{genre} new artist",
    ]

    for q in queries:
        for offset in [0, 50]:
            if len(artists) >= limit:
                break
            try:
                data = await _api_get("/search", {
                    "q": q, "type": "artist",
                    "limit": min(limit, 50), "offset": offset,
                })
                for a in data.get("artists", {}).get("items", []):
                    if a["id"] not in artists:
                        artists[a["id"]] = {
                            "spotify_id": a["id"],
                            "name": a["name"],
                            "followers": a.get("followers", {}).get("total", 0),
                            "popularity": a.get("popularity", 0),
                            "genres": a.get("genres", []),
                            "image_url": a["images"][0]["url"] if a.get("images") else None,
                        }
                await asyncio.sleep(0.12)
            except Exception:
                continue

    return list(artists.values())


async def _discover_related(artist_id: str) -> list[dict]:
    """Get related artists from Spotify's recommendation graph."""
    from services.spotify_client import _api_get

    try:
        data = await _api_get(f"/artists/{artist_id}/related-artists")
        return [
            {
                "spotify_id": a["id"],
                "name": a["name"],
                "followers": a.get("followers", {}).get("total", 0),
                "popularity": a.get("popularity", 0),
                "genres": a.get("genres", []),
                "image_url": a["images"][0]["url"] if a.get("images") else None,
            }
            for a in data.get("artists", [])
        ]
    except Exception:
        return []


async def _discover_new_releases(limit: int = 50) -> list[dict]:
    """Pull artists from Spotify's new releases."""
    from services.spotify_client import _api_get

    artists = {}
    try:
        data = await _api_get("/browse/new-releases", {"limit": limit})
        for album in data.get("albums", {}).get("items", []):
            for a in album.get("artists", []):
                if a["id"] not in artists:
                    full = await spotify_client.get_artist(a["id"])
                    if full:
                        artists[a["id"]] = {
                            "spotify_id": full["id"],
                            "name": full["name"],
                            "followers": full.get("followers", 0),
                            "popularity": full.get("popularity", 0),
                            "genres": full.get("genres", []),
                            "image_url": full.get("image_url"),
                        }
                    await asyncio.sleep(0.1)
    except Exception:
        pass

    return list(artists.values())


async def _discover_from_playlists(category: str, limit: int = 5) -> list[dict]:
    """Mine artists from editorial playlists in a category."""
    from services.spotify_client import _api_get

    artists = {}
    try:
        data = await _api_get(f"/browse/categories/{category}/playlists", {"limit": limit})
        playlists = data.get("playlists", {}).get("items", [])

        for pl in playlists[:limit]:
            if not pl or not pl.get("id"):
                continue
            try:
                tracks = await _api_get(f"/playlists/{pl['id']}/tracks", {"limit": 50})
                for item in tracks.get("items", []):
                    track = item.get("track")
                    if not track:
                        continue
                    for a in track.get("artists", []):
                        if a["id"] not in artists:
                            artists[a["id"]] = {
                                "spotify_id": a["id"],
                                "name": a["name"],
                                "followers": 0,
                                "popularity": 0,
                                "genres": [],
                                "image_url": None,
                                "_needs_enrichment": True,
                            }
                await asyncio.sleep(0.2)
            except Exception:
                continue
    except Exception:
        pass

    return list(artists.values())


async def _discover_by_search(query: str) -> list[dict]:
    """Free-text search for discovering niche/emerging artists."""
    from services.spotify_client import _api_get

    try:
        data = await _api_get("/search", {
            "q": query, "type": "artist", "limit": 50,
        })
        return [
            {
                "spotify_id": a["id"],
                "name": a["name"],
                "followers": a.get("followers", {}).get("total", 0),
                "popularity": a.get("popularity", 0),
                "genres": a.get("genres", []),
                "image_url": a["images"][0]["url"] if a.get("images") else None,
            }
            for a in data.get("artists", {}).get("items", [])
        ]
    except Exception:
        return []


async def _enrich_artist(artist: dict) -> dict:
    """Fill in missing data for a partially-discovered artist."""
    if not artist.get("_needs_enrichment"):
        return artist

    full = await spotify_client.get_artist(artist["spotify_id"])
    if full:
        artist["followers"] = full.get("followers", 0)
        artist["popularity"] = full.get("popularity", 0)
        artist["genres"] = full.get("genres", [])
        artist["image_url"] = full.get("image_url")
    artist.pop("_needs_enrichment", None)
    return artist


# ── Main Agent Loop ────────────────────────────────────────────────────

async def run_discovery(
    max_artists: int = 2000,
    include_genres: bool = True,
    include_related: bool = True,
    include_new_releases: bool = True,
    include_playlists: bool = True,
    include_emerging: bool = True,
    include_moods: bool = True,
) -> dict:
    """Run the full discovery agent.

    Crawls Spotify through multiple strategies, validates and stores
    every discovered artist. Returns a detailed report.
    """
    if _agent_state["running"]:
        return {"status": "already_running", "message": "Agent is already running"}

    _agent_state["running"] = True
    _agent_state["last_run"] = datetime.utcnow().isoformat()

    if not spotify_client.is_configured():
        _agent_state["running"] = False
        return {"status": "error", "reason": "Spotify not configured"}

    known_ids = await _get_known_spotify_ids()
    discovered: dict[str, dict] = {}
    stats = {
        "genre_sweep": 0,
        "related_crawl": 0,
        "new_releases": 0,
        "playlist_mining": 0,
        "emerging_search": 0,
        "mood_search": 0,
        "already_known": 0,
        "failed_validation": 0,
        "stored": 0,
        "enriched": 0,
        "errors": 0,
    }

    # ── Strategy 1: Genre sweep ──
    if include_genres and len(discovered) < max_artists:
        logger.info("Discovery: Genre sweep starting (%d genres)", len(GENRE_SEARCH_TERMS))
        for genre in GENRE_SEARCH_TERMS:
            if len(discovered) >= max_artists:
                break
            try:
                artists = await _discover_by_genre(genre, limit=50)
                for a in artists:
                    sid = a["spotify_id"]
                    if sid not in discovered and sid not in known_ids:
                        discovered[sid] = a
                        discovered[sid]["_source_genre"] = genre
                        stats["genre_sweep"] += 1
                await asyncio.sleep(0.2)
            except Exception:
                stats["errors"] += 1

    # ── Strategy 2: Related artist crawl ──
    if include_related and len(discovered) < max_artists:
        seed_ids = list(known_ids)[:30]
        new_ids = [a["spotify_id"] for a in list(discovered.values())[:20]]
        crawl_seeds = seed_ids + new_ids

        logger.info("Discovery: Related artist crawl (%d seeds)", len(crawl_seeds))
        for seed_id in crawl_seeds:
            if len(discovered) >= max_artists:
                break
            try:
                related = await _discover_related(seed_id)
                for a in related:
                    sid = a["spotify_id"]
                    if sid not in discovered and sid not in known_ids:
                        discovered[sid] = a
                        discovered[sid]["_source_genre"] = (a.get("genres") or ["unknown"])[0]
                        stats["related_crawl"] += 1
                await asyncio.sleep(0.15)
            except Exception:
                stats["errors"] += 1

    # ── Strategy 3: New releases ──
    if include_new_releases and len(discovered) < max_artists:
        logger.info("Discovery: New releases")
        try:
            nr_artists = await _discover_new_releases(limit=50)
            for a in nr_artists:
                sid = a["spotify_id"]
                if sid not in discovered and sid not in known_ids:
                    discovered[sid] = a
                    discovered[sid]["_source_genre"] = (a.get("genres") or ["unknown"])[0]
                    stats["new_releases"] += 1
        except Exception:
            stats["errors"] += 1

    # ── Strategy 4: Playlist mining ──
    if include_playlists and len(discovered) < max_artists:
        logger.info("Discovery: Playlist mining (%d categories)", len(PLAYLIST_CATEGORIES))
        for category in PLAYLIST_CATEGORIES:
            if len(discovered) >= max_artists:
                break
            try:
                pl_artists = await _discover_from_playlists(category, limit=3)
                for a in pl_artists:
                    sid = a["spotify_id"]
                    if sid not in discovered and sid not in known_ids:
                        discovered[sid] = a
                        stats["playlist_mining"] += 1
                await asyncio.sleep(0.3)
            except Exception:
                stats["errors"] += 1

    # ── Strategy 5: Emerging artist search ──
    if include_emerging and len(discovered) < max_artists:
        logger.info("Discovery: Emerging artist search")
        for query in SEARCH_QUERIES_FOR_EMERGING:
            if len(discovered) >= max_artists:
                break
            try:
                em_artists = await _discover_by_search(query)
                for a in em_artists:
                    sid = a["spotify_id"]
                    if sid not in discovered and sid not in known_ids:
                        discovered[sid] = a
                        discovered[sid]["_source_genre"] = (a.get("genres") or ["unknown"])[0]
                        stats["emerging_search"] += 1
                await asyncio.sleep(0.2)
            except Exception:
                stats["errors"] += 1

    # ── Strategy 6: Mood/vibe search ──
    if include_moods and len(discovered) < max_artists:
        logger.info("Discovery: Mood search")
        for mood in MOOD_SEARCH_TERMS:
            if len(discovered) >= max_artists:
                break
            try:
                mood_artists = await _discover_by_search(mood)
                for a in mood_artists:
                    sid = a["spotify_id"]
                    if sid not in discovered and sid not in known_ids:
                        discovered[sid] = a
                        discovered[sid]["_source_genre"] = (a.get("genres") or ["unknown"])[0]
                        stats["mood_search"] += 1
                await asyncio.sleep(0.2)
            except Exception:
                stats["errors"] += 1

    # ── Enrich partially-discovered artists ──
    logger.info("Discovery: Enriching %d artists needing data",
                sum(1 for a in discovered.values() if a.get("_needs_enrichment")))
    enrich_count = 0
    for sid, artist in list(discovered.items()):
        if artist.get("_needs_enrichment"):
            discovered[sid] = await _enrich_artist(artist)
            stats["enriched"] += 1
            enrich_count += 1
            if enrich_count % 20 == 0:
                await asyncio.sleep(0.5)

    # ── Validate and stage to queue ──
    logger.info("Discovery: Staging %d artists to review queue", len(discovered))
    for sid, artist in discovered.items():
        valid, reason = _validate_artist_data(artist)
        if not valid:
            stats["failed_validation"] += 1
            continue

        genre = artist.pop("_source_genre", (artist.get("genres") or ["unknown"])[0])
        artist.pop("_needs_enrichment", None)

        queued = await _queue_artist(artist, genre)
        if queued:
            stats["stored"] += 1
        else:
            stats["already_known"] += 1

    result = {
        "status": "completed",
        "total_discovered": len(discovered),
        "total_queued": stats["stored"],
        "strategies": stats,
        "duration_note": "Agent completed — discoveries staged for review",
    }

    _agent_state["running"] = False
    _agent_state["last_result"] = result
    _agent_state["runs_completed"] += 1

    return result


async def _queue_artist(artist: dict, source_genre: str) -> bool:
    """Stage a validated artist to the discovery queue for human review."""
    try:
        async with async_session() as session:
            existing = await session.execute(
                select(DiscoveryQueue).where(
                    and_(
                        DiscoveryQueue.spotify_id == artist["spotify_id"],
                        DiscoveryQueue.status == "pending",
                    )
                )
            )
            if existing.scalar_one_or_none():
                return False

            quality = _quality_score(artist)
            item = DiscoveryQueue(
                id=_id(),
                artist_name=artist["name"],
                spotify_id=artist["spotify_id"],
                followers=artist.get("followers"),
                popularity=artist.get("popularity"),
                genre_primary=source_genre,
                genres_json=artist.get("genres", []),
                career_stage=_infer_stage(artist.get("followers") or 0),
                image_url=artist.get("image_url"),
                discovery_source="agent_discovery",
                quality_score=quality,
                status="pending",
                raw_data_json=artist,
            )
            session.add(item)
            await session.commit()
            return True
    except Exception:
        return False


async def approve_queued(item_ids: list[str]) -> dict:
    """Approve queued discoveries — move them into the knowledge DB."""
    approved = 0
    failed = 0

    async with async_session() as session:
        result = await session.execute(
            select(DiscoveryQueue).where(
                and_(
                    DiscoveryQueue.id.in_(item_ids),
                    DiscoveryQueue.status == "pending",
                )
            )
        )
        items = result.scalars().all()

        for item in items:
            artist_data = {
                "spotify_id": item.spotify_id,
                "name": item.artist_name,
                "followers": item.followers,
                "popularity": item.popularity,
                "genres": item.genres_json or [],
                "image_url": item.image_url,
            }

            stored = await _store_artist_snapshot(artist_data, item.genre_primary or "unknown")
            if stored:
                approved += 1
            else:
                approved += 1

            item.status = "approved"
            item.reviewed_at = datetime.utcnow()

        await session.commit()

    if approved > 0:
        await calculate_genre_benchmarks()
        await cache.cache_clear("ai")

    return {"approved": approved, "failed": failed}


async def reject_queued(item_ids: list[str]) -> dict:
    """Reject queued discoveries — mark them as rejected."""
    async with async_session() as session:
        result = await session.execute(
            select(DiscoveryQueue).where(
                and_(
                    DiscoveryQueue.id.in_(item_ids),
                    DiscoveryQueue.status == "pending",
                )
            )
        )
        items = result.scalars().all()

        for item in items:
            item.status = "rejected"
            item.reviewed_at = datetime.utcnow()

        await session.commit()

    return {"rejected": len(items)}


async def approve_all_pending() -> dict:
    """Approve all pending items in the queue."""
    async with async_session() as session:
        result = await session.execute(
            select(DiscoveryQueue).where(DiscoveryQueue.status == "pending")
        )
        items = result.scalars().all()

    if not items:
        return {"approved": 0}

    ids = [item.id for item in items]
    return await approve_queued(ids)


async def get_queue_stats() -> dict:
    """Get counts for the discovery queue."""
    try:
        async with async_session() as session:
            pending = await session.scalar(
                select(func.count(DiscoveryQueue.id))
                .where(DiscoveryQueue.status == "pending")
            ) or 0
            approved = await session.scalar(
                select(func.count(DiscoveryQueue.id))
                .where(DiscoveryQueue.status == "approved")
            ) or 0
            rejected = await session.scalar(
                select(func.count(DiscoveryQueue.id))
                .where(DiscoveryQueue.status == "rejected")
            ) or 0

        return {"pending": pending, "approved": approved, "rejected": rejected}
    except Exception:
        return {"pending": 0, "approved": 0, "rejected": 0}


async def get_queue_items(
    status: str = "pending",
    limit: int = 50,
    offset: int = 0,
    sort_by: str = "quality",
) -> dict:
    """Get items from the discovery queue."""
    from sqlalchemy import desc

    try:
        async with async_session() as session:
            query = select(DiscoveryQueue).where(DiscoveryQueue.status == status)

            if sort_by == "quality":
                query = query.order_by(desc(DiscoveryQueue.quality_score))
            elif sort_by == "followers":
                query = query.order_by(desc(DiscoveryQueue.followers))
            elif sort_by == "popularity":
                query = query.order_by(desc(DiscoveryQueue.popularity))
            else:
                query = query.order_by(desc(DiscoveryQueue.discovered_at))

            total = await session.scalar(
                select(func.count(DiscoveryQueue.id))
                .where(DiscoveryQueue.status == status)
            ) or 0

            result = await session.execute(query.offset(offset).limit(limit))
            items = result.scalars().all()

        return {
            "total": total,
            "items": [
                {
                    "id": item.id,
                    "artist_name": item.artist_name,
                    "spotify_id": item.spotify_id,
                    "followers": item.followers,
                    "popularity": item.popularity,
                    "genre": item.genre_primary,
                    "genres": item.genres_json,
                    "career_stage": item.career_stage,
                    "image_url": item.image_url,
                    "quality_score": item.quality_score,
                    "discovery_source": item.discovery_source,
                    "discovered_at": item.discovered_at.isoformat() if item.discovered_at else None,
                    "status": item.status,
                }
                for item in items
            ],
        }
    except Exception:
        return {"total": 0, "items": []}


async def get_agent_status() -> dict:
    """Get current agent state including queue stats."""
    try:
        queue = await get_queue_stats()

        async with async_session() as session:
            total = await session.scalar(
                select(func.count(func.distinct(ArtistIntelligence.artist_name)))
            ) or 0
            total_training = await session.scalar(
                select(func.count(TrainingData.id))
            ) or 0
            genres = await session.scalar(
                select(func.count(func.distinct(ArtistIntelligence.genre_primary)))
            ) or 0

            today_count = await session.scalar(
                select(func.count(ArtistIntelligence.id))
                .where(ArtistIntelligence.snapshot_date == date.today())
            ) or 0

        return {
            **_agent_state,
            "queue": queue,
            "knowledge_db": {
                "total_artists": total,
                "total_training": total_training,
                "genres": genres,
                "collected_today": today_count,
            },
        }
    except Exception:
        return {**_agent_state, "queue": {"pending": 0, "approved": 0, "rejected": 0}}


async def run_quick_discovery(genres: list[str] = None, max_per_genre: int = 30) -> dict:
    """Lighter discovery run — specific genres only. Stages to queue."""
    if not spotify_client.is_configured():
        return {"status": "error", "reason": "Spotify not configured"}

    target_genres = genres or ["pop", "hip hop", "r&b", "rock", "indie", "electronic"]
    known_ids = await _get_known_spotify_ids()
    queued = 0
    total = 0

    for genre in target_genres:
        artists = await _discover_by_genre(genre, limit=max_per_genre)
        for a in artists:
            total += 1
            if a["spotify_id"] in known_ids:
                continue
            valid, _ = _validate_artist_data(a)
            if not valid:
                continue
            if await _queue_artist(a, genre):
                queued += 1
        await asyncio.sleep(0.3)

    return {
        "status": "completed",
        "genres_searched": len(target_genres),
        "artists_found": total,
        "new_artists_queued": queued,
        "message": f"{queued} artists staged for review",
    }
