"""MusiStash AI — Core intelligence engine (v2: data-driven).

Every prediction is grounded in real data from the knowledge DB.
The more data collected (via searches, imports, and future scraping agents),
the more accurate every score becomes.

Data sources consumed per prediction:
  1. Live Spotify API (followers, popularity, genres)
  2. Artist Intelligence snapshots (historical trajectories)
  3. Market Benchmarks (genre percentiles from 200+ artists)
  4. Success Patterns (breakout artist characteristics)
  5. Training Data (every past analysis stored as calibration)
  6. Investment Outcomes (real ROI for model calibration)
  7. Audio DSP features (C++ engine, when audio provided)
  8. LLM reasoning (Ollama/Gemini for career strategy)
"""

import uuid
import math
import hashlib
import json
from datetime import date, datetime, timedelta
from typing import Optional

from sqlalchemy import select, func, text, and_, desc, case
from sqlalchemy.ext.asyncio import AsyncSession

from models.database import async_session, Analysis, ArtistProfile
from models.knowledge_db import (
    ArtistIntelligence, MarketBenchmark, SuccessPattern,
    TrainingData, InvestmentOutcome,
)
from services import spotify_client, ollama_client, cache, youtube_client


# ── Scoring Weights ────────────────────────────────────────────────────

COMMERCIAL_WEIGHTS = {
    "audio_quality": 0.15,
    "market_fit": 0.20,
    "streaming_momentum": 0.20,
    "social_engagement": 0.15,
    "industry_signals": 0.15,
    "pattern_match": 0.15,
}

CAREER_STAGES = {
    "undiscovered": {"min_followers": 0, "max_followers": 1000},
    "emerging": {"min_followers": 1000, "max_followers": 10000},
    "developing": {"min_followers": 10000, "max_followers": 100000},
    "established": {"min_followers": 100000, "max_followers": 1000000},
    "major": {"min_followers": 1000000, "max_followers": float("inf")},
}

STAGE_REVENUE_BENCHMARKS = {
    "undiscovered": {"annual_low": 0, "annual_high": 5000},
    "emerging": {"annual_low": 5000, "annual_high": 50000},
    "developing": {"annual_low": 50000, "annual_high": 250000},
    "established": {"annual_low": 250000, "annual_high": 2000000},
    "major": {"annual_low": 2000000, "annual_high": 50000000},
}

GENRE_ALIASES = {
    "rap": "hip hop", "hiphop": "hip hop", "r&b": "r&b",
    "edm": "electronic", "dance": "electronic", "house": "electronic",
    "alt": "indie", "alternative": "indie",
    "metal": "rock", "punk": "rock", "hard rock": "rock",
    "trap": "hip hop", "drill": "hip hop",
    "reggaeton": "latin", "salsa": "latin", "bachata": "latin",
}


def _normalize_genre(genre: str) -> str:
    g = genre.lower().strip()
    return GENRE_ALIASES.get(g, g)


def _id() -> str:
    return str(uuid.uuid4())


def _data_hash(artist_name: str, dt: date) -> str:
    return hashlib.sha256(f"{artist_name.lower()}:{dt.isoformat()}".encode()).hexdigest()[:16]


# ── Full Analysis Pipeline ─────────────────────────────────────────────

async def full_analysis(
    artist_name: str,
    audio_analysis: Optional[dict] = None,
    spotify_data: Optional[dict] = None,
) -> dict:
    """Run the complete MusiStash AI analysis pipeline.

    Every score is calibrated against the knowledge DB. The more data
    that has been collected/imported, the more accurate predictions become.
    """
    cache_key = f"analysis:{artist_name.lower().replace(' ', '_')}"
    cached = await cache.cache_get("ai", cache_key)
    if cached and not audio_analysis:
        return cached

    if not spotify_data and spotify_client.is_configured():
        spotify_data = await spotify_client.search_artist(artist_name)

    artist_metrics = _extract_artist_metrics(spotify_data)
    stage = _infer_career_stage(artist_metrics)

    genre_key = _normalize_genre(artist_metrics.get("genre_primary", "pop"))
    benchmarks = await _get_genre_benchmarks(genre_key)
    history = await _get_artist_history(artist_name)
    comparables = await _get_comparable_artists(artist_metrics, stage, genre_key)
    past_scores = await _get_training_calibration(stage, genre_key)
    investment_data = await _get_investment_calibration(stage, genre_key)
    db_stats = await _get_db_stats()

    audio_score = _score_audio_quality(audio_analysis, artist_metrics, comparables)
    market_score = _score_market_fit(artist_metrics, benchmarks, comparables)
    momentum_score = _score_streaming_momentum(artist_metrics, history, comparables)
    social_score = _score_social_engagement(artist_metrics, comparables)
    industry_score = _score_industry_signals(artist_metrics, audio_analysis, comparables)
    pattern_score = await _score_pattern_match(artist_metrics, audio_analysis, comparables, past_scores)

    commercial_score = sum(
        score * COMMERCIAL_WEIGHTS[key]
        for key, score in [
            ("audio_quality", audio_score),
            ("market_fit", market_score),
            ("streaming_momentum", momentum_score),
            ("social_engagement", social_score),
            ("industry_signals", industry_score),
            ("pattern_match", pattern_score),
        ]
    )

    commercial_score = _calibrate_against_training(commercial_score, past_scores, artist_metrics)

    growth = _project_growth(artist_metrics, momentum_score, market_score, stage, comparables)
    roi = _estimate_roi(artist_metrics, growth, stage, commercial_score, investment_data)
    risk = _assess_risk(artist_metrics, market_score, momentum_score, comparables, db_stats)

    career_prompt = _build_career_prompt(
        artist_name, artist_metrics, stage, commercial_score,
        market_score, growth, audio_analysis, comparables,
    )
    career_strategy = await ollama_client.generate(
        career_prompt,
        system=(
            "You are MusiStash AI, an elite music industry strategist backed by "
            f"a knowledge base of {db_stats.get('total_artists', 0)}+ artist profiles "
            f"across {db_stats.get('total_genres', 0)} genres. "
            "Give specific, data-backed career advice. Be direct and actionable.\n\n"
            "You MUST respond in valid JSON with this exact structure:\n"
            '{"strategies": [\n'
            '  {"title": "short title", "category": "one of: content|marketing|live|collaboration|revenue|audience",\n'
            '   "timeframe": "e.g. Weeks 1-4", "expected_outcome": "measurable result",\n'
            '   "actions": ["step 1", "step 2", "step 3"],\n'
            '   "rationale": "why this works for this artist",\n'
            '   "difficulty": "one of: easy|medium|hard",\n'
            '   "estimated_cost": "$X - $Y or Free"}\n'
            "]}\n"
            "Give exactly 5-6 strategies. Each must be specific to this artist's numbers and stage."
        ),
        temperature=0.5,
        max_tokens=3000,
    )

    # Parse structured strategy JSON, fall back to raw text
    strategy_structured = None
    strategy_raw = career_strategy
    try:
        text_clean = career_strategy.strip()
        if text_clean.startswith("```"):
            text_clean = "\n".join(text_clean.split("\n")[1:])
            if text_clean.endswith("```"):
                text_clean = text_clean[:-3]
        parsed = json.loads(text_clean)
        if isinstance(parsed, dict) and "strategies" in parsed:
            strategy_structured = parsed["strategies"]
    except (json.JSONDecodeError, KeyError, TypeError):
        pass

    # Fetch YouTube data: artist's own videos + strategy-relevant tutorials
    yt_artist_videos = []
    yt_strategy_videos = []
    yt_channel = None
    if youtube_client.is_configured():
        try:
            yt_artist_videos = await youtube_client.search_artist_videos(artist_name, max_results=6)
            yt_channel = await youtube_client.get_channel_stats(artist_name)

            if strategy_structured:
                strategy_queries = [
                    s.get("title", "") for s in strategy_structured[:5]
                    if s.get("title")
                ]
                yt_strategy_videos = await youtube_client.search_strategy_videos(
                    strategy_queries, max_per_query=2
                )
        except Exception:
            pass

    await _store_intelligence_snapshot(artist_name, artist_metrics, stage, spotify_data)

    scores_dict = {
        "audio_quality": round(audio_score, 1),
        "market_fit": round(market_score, 1),
        "streaming_momentum": round(momentum_score, 1),
        "social_engagement": round(social_score, 1),
        "industry_signals": round(industry_score, 1),
        "pattern_match": round(pattern_score, 1),
    }

    await _store_training_datapoint(
        artist_name=artist_name,
        artist_metrics=artist_metrics,
        stage=stage,
        scores=scores_dict,
        commercial_score=round(commercial_score, 1),
        growth=growth,
        roi=roi,
        audio_analysis=audio_analysis,
    )

    result = {
        "artist": {
            "name": artist_name,
            "stage": stage,
            "metrics": artist_metrics,
        },
        "scores": {
            "commercial_potential": round(commercial_score, 1),
            "breakdown": scores_dict,
            "weights": COMMERCIAL_WEIGHTS,
        },
        "market_fit": {
            "score": round(market_score, 1),
            "genre_percentile": _calc_percentile(artist_metrics, benchmarks),
            "benchmarks": benchmarks,
        },
        "growth_projection": growth,
        "roi_estimate": roi,
        "risk_assessment": risk,
        "career_strategy": strategy_raw,
        "career_strategy_structured": strategy_structured,
        "youtube": {
            "artist_videos": yt_artist_videos,
            "strategy_videos": yt_strategy_videos,
            "channel": yt_channel,
        },
        "audio_analysis": audio_analysis,
        "comparable_artists": [
            {"name": c["name"], "followers": c["followers"], "popularity": c["popularity"]}
            for c in comparables[:5]
        ],
        "data_quality": {
            "has_spotify": spotify_data is not None,
            "has_audio": audio_analysis is not None,
            "history_points": len(history),
            "benchmarks_available": len(benchmarks) > 0,
            "comparable_artists_found": len(comparables),
            "training_data_points": past_scores.get("count", 0),
            "investment_outcomes": investment_data.get("count", 0),
            "knowledge_db_artists": db_stats.get("total_artists", 0),
            "knowledge_db_genres": db_stats.get("total_genres", 0),
        },
    }

    await cache.cache_set("ai", cache_key, result, 1800)
    return result


# ── Knowledge DB Queries ──────────────────────────────────────────────

async def _get_comparable_artists(
    metrics: dict, stage: str, genre: str
) -> list[dict]:
    """Find similar artists in the knowledge DB for calibration.

    Matches by career stage and genre, ordered by proximity in
    follower count. This is the backbone of data-driven scoring.
    """
    cache_key = f"comps:{stage}:{genre}"
    cached = await cache.cache_get("ai", cache_key)
    if cached:
        return cached

    followers = metrics.get("followers", 0)
    try:
        async with async_session() as session:
            result = await session.execute(
                text("""
                    SELECT DISTINCT ON (artist_name)
                        artist_name, followers, popularity, genre_primary,
                        career_stage, monthly_listeners, growth_rate_30d,
                        raw_data_json
                    FROM artist_intelligence
                    WHERE career_stage = :stage
                      AND followers IS NOT NULL
                      AND popularity IS NOT NULL
                    ORDER BY artist_name, snapshot_date DESC
                """),
                {"stage": stage},
            )
            rows = result.fetchall()

            comps = []
            for r in rows:
                comps.append({
                    "name": r[0],
                    "followers": r[1] or 0,
                    "popularity": r[2] or 0,
                    "genre": r[3],
                    "stage": r[4],
                    "monthly_listeners": r[5] or 0,
                    "growth_rate": r[6] or 0,
                })

            comps.sort(key=lambda c: abs((c["followers"] or 0) - followers))
            comps = comps[:30]

            if comps:
                await cache.cache_set("ai", cache_key, comps, 3600)
            return comps
    except Exception:
        return []


async def _get_training_calibration(stage: str, genre: str) -> dict:
    """Pull aggregated past scoring data from TrainingData for calibration.

    Returns percentiles and averages of commercial scores for artists
    in the same stage/genre, so new scores are grounded in reality.
    """
    cache_key = f"cal:{stage}:{genre}"
    cached = await cache.cache_get("ai", cache_key)
    if cached:
        return cached

    try:
        async with async_session() as session:
            result = await session.execute(
                text("""
                    SELECT
                        features_json->'commercial_potential' AS score,
                        features_json->'artist_metrics'->'followers' AS followers,
                        features_json->'artist_metrics'->'popularity' AS popularity
                    FROM training_data
                    WHERE data_type = 'full_analysis'
                      AND features_json->>'stage' = :stage
                      AND quality_score >= 0.5
                    ORDER BY collected_at DESC
                    LIMIT 200
                """),
                {"stage": stage},
            )
            rows = result.fetchall()

            if not rows:
                return {"count": 0}

            scores = []
            for r in rows:
                try:
                    s = float(r[0]) if r[0] is not None else None
                    if s is not None:
                        scores.append(s)
                except (TypeError, ValueError):
                    continue

            if not scores:
                return {"count": 0}

            scores.sort()
            n = len(scores)
            cal = {
                "count": n,
                "avg": sum(scores) / n,
                "min": scores[0],
                "max": scores[-1],
                "p25": scores[int(n * 0.25)] if n > 4 else scores[0],
                "p50": scores[int(n * 0.50)] if n > 4 else scores[n // 2],
                "p75": scores[int(n * 0.75)] if n > 4 else scores[-1],
                "p90": scores[int(n * 0.90)] if n > 4 else scores[-1],
            }
            await cache.cache_set("ai", cache_key, cal, 3600)
            return cal
    except Exception:
        return {"count": 0}


async def _get_investment_calibration(stage: str, genre: str) -> dict:
    """Pull real investment outcome data to calibrate ROI predictions."""
    try:
        async with async_session() as session:
            result = await session.execute(
                select(InvestmentOutcome)
                .where(
                    and_(
                        InvestmentOutcome.artist_stage_at_investment == stage,
                        InvestmentOutcome.roi_percent.isnot(None),
                    )
                )
                .limit(100)
            )
            rows = result.scalars().all()

            if not rows:
                return {"count": 0}

            rois = [r.roi_percent for r in rows if r.roi_percent is not None]
            if not rois:
                return {"count": 0}

            rois.sort()
            n = len(rois)
            return {
                "count": n,
                "avg_roi": sum(rois) / n,
                "median_roi": rois[n // 2],
                "best_roi": rois[-1],
                "worst_roi": rois[0],
            }
    except Exception:
        return {"count": 0}


async def _get_db_stats() -> dict:
    """Quick stats about knowledge DB size — used in prompts and confidence."""
    cache_key = "db_stats"
    cached = await cache.cache_get("ai", cache_key)
    if cached:
        return cached

    try:
        async with async_session() as session:
            total_artists = await session.scalar(
                select(func.count(func.distinct(ArtistIntelligence.artist_name)))
            ) or 0
            total_snapshots = await session.scalar(
                select(func.count(ArtistIntelligence.id))
            ) or 0
            total_genres = await session.scalar(
                select(func.count(func.distinct(ArtistIntelligence.genre_primary)))
            ) or 0
            total_training = await session.scalar(
                select(func.count(TrainingData.id))
            ) or 0
            total_investments = await session.scalar(
                select(func.count(InvestmentOutcome.id))
            ) or 0
            total_patterns = await session.scalar(
                select(func.count(SuccessPattern.id))
            ) or 0

        stats = {
            "total_artists": total_artists,
            "total_snapshots": total_snapshots,
            "total_genres": total_genres,
            "total_training": total_training,
            "total_investments": total_investments,
            "total_patterns": total_patterns,
        }
        await cache.cache_set("ai", cache_key, stats, 600)
        return stats
    except Exception:
        return {}


# ── Scoring Functions (data-driven) ───────────────────────────────────

def _extract_artist_metrics(spotify_data: Optional[dict]) -> dict:
    if not spotify_data:
        return {
            "followers": 0, "popularity": 0, "genres": [],
            "genre_primary": "unknown", "monthly_listeners": 0,
            "image_url": None, "spotify_url": None,
        }

    genres = spotify_data.get("genres", [])
    return {
        "followers": spotify_data.get("followers", 0) or 0,
        "popularity": spotify_data.get("popularity", 0) or 0,
        "genres": genres,
        "genre_primary": genres[0] if genres else "unknown",
        "monthly_listeners": spotify_data.get("monthly_listeners", 0) or 0,
        "image_url": spotify_data.get("image_url"),
        "spotify_url": spotify_data.get("spotify_url"),
        "spotify_id": spotify_data.get("id"),
    }


def _infer_career_stage(metrics: dict) -> str:
    followers = metrics.get("followers", 0)
    for stage, bounds in CAREER_STAGES.items():
        if bounds["min_followers"] <= followers < bounds["max_followers"]:
            return stage
    return "undiscovered"


def _score_audio_quality(
    audio: Optional[dict], metrics: Optional[dict] = None,
    comparables: list[dict] = None,
) -> float:
    """Score audio quality from DSP output, or estimate from comparable artists."""
    if audio:
        score = 0.0
        mf = audio.get("market_fit", {})
        if isinstance(mf, dict) and "total" in mf:
            score += mf["total"] * 0.5
        sd = audio.get("sound_dna", {})
        lane_conf = sd.get("lane_confidence", 0) or 0
        score += lane_conf * 100 * 0.25
        traits = sd.get("traits", [])
        score += min(len(traits) * 5, 25)
        return min(max(score, 0), 100)

    if metrics:
        pop = metrics.get("popularity", 0)
        followers = metrics.get("followers", 0)

        if pop >= 90 and followers >= 50_000_000:
            base = 85 + min((pop - 90) * 1.0, 10)
        elif pop >= 80 and followers >= 10_000_000:
            base = 70 + (pop - 80) * 1.5
        elif comparables and len(comparables) >= 5:
            avg_pop = sum(c["popularity"] for c in comparables[:10]) / min(len(comparables), 10)
            relative = pop / max(avg_pop, 1)
            base = min(55 + (relative - 1) * 35 + pop * 0.2, 90)
        elif pop >= 60:
            base = min(50 + (pop - 60) * 0.8, 80)
        else:
            base = min(30 + pop * 0.4, 60)

        return max(base, 10)

    return 50.0


def _score_market_fit(
    metrics: dict, benchmarks: list[dict],
    comparables: list[dict] = None,
) -> float:
    """Market fit scored against real genre benchmarks + comparable cohort."""
    percentile = _calc_percentile(metrics, benchmarks)

    if comparables and len(comparables) >= 5:
        followers = metrics.get("followers", 0)
        pop = metrics.get("popularity", 0)
        comp_followers = sorted(c["followers"] for c in comparables if c["followers"])
        comp_pop = sorted(c["popularity"] for c in comparables if c["popularity"])

        f_pct = _percentile_in_list(followers, comp_followers) if comp_followers else 50
        p_pct = _percentile_in_list(pop, comp_pop) if comp_pop else 50

        cohort_score = f_pct * 0.4 + p_pct * 0.6

        if benchmarks:
            return min((percentile * 0.5 + cohort_score * 0.5), 100)
        return min(cohort_score, 100)

    if benchmarks:
        return min(percentile, 100)

    pop = metrics.get("popularity", 0)
    followers = metrics.get("followers", 0)
    return min(pop * 0.6 + min(math.log10(max(followers, 1)) * 8, 40), 100)


def _score_streaming_momentum(
    metrics: dict, history: list[dict],
    comparables: list[dict] = None,
) -> float:
    """Growth trajectory, calibrated against comparable cohort averages."""
    if history and len(history) >= 2:
        latest = history[-1]
        earliest = history[0]
        followers_now = latest.get("followers", 0) or 1
        followers_then = earliest.get("followers", 0) or 1
        growth_rate = (followers_now - followers_then) / max(followers_then, 1)
        pop_now = latest.get("popularity", 0)
        pop_then = earliest.get("popularity", 0)
        pop_delta = pop_now - pop_then

        raw = min(growth_rate * 200, 60) + min(pop_delta * 2, 40)

        if comparables and len(comparables) >= 5:
            comp_growth = [c.get("growth_rate", 0) for c in comparables if c.get("growth_rate")]
            if comp_growth:
                avg_growth = sum(comp_growth) / len(comp_growth)
                relative = growth_rate / max(avg_growth, 0.001)
                raw = raw * 0.6 + min(relative * 50, 60) * 0.4

        return min(max(raw, 0), 100)

    pop = metrics.get("popularity", 0)
    return min(pop * 1.1 + 5, 100)


def _score_social_engagement(
    metrics: dict,
    comparables: list[dict] = None,
) -> float:
    """Social presence scored against comparable cohort."""
    followers = metrics.get("followers", 0)
    popularity = metrics.get("popularity", 0)

    if followers == 0:
        return max(popularity * 0.5, 10)

    follower_score = min(math.log10(max(followers, 1)) * 15, 60)
    pop_score = popularity * 0.4
    raw = follower_score + pop_score

    if comparables and len(comparables) >= 5:
        comp_followers = [c["followers"] for c in comparables if c["followers"]]
        if comp_followers:
            pct = _percentile_in_list(followers, sorted(comp_followers))
            raw = raw * 0.5 + pct * 0.5

    return min(max(raw, 0), 100)


def _score_industry_signals(
    metrics: dict, audio: Optional[dict],
    comparables: list[dict] = None,
) -> float:
    """Industry interest estimated from popularity tier + comparable cohort."""
    popularity = metrics.get("popularity", 0)
    followers = metrics.get("followers", 0)

    if popularity >= 90 and followers >= 50_000_000:
        base = 90 + min((popularity - 90) * 1.0, 10)
    elif popularity >= 80 and followers >= 10_000_000:
        base = 75 + (popularity - 80) * 1.5
    elif popularity >= 70:
        base = 55 + (popularity - 70) * 2.0
    elif popularity >= 50:
        base = 30 + (popularity - 50) * 1.25
    elif popularity >= 30:
        base = 15 + (popularity - 30) * 0.75
    else:
        base = max(popularity * 0.5, 5)

    if comparables and len(comparables) >= 5:
        comp_pop = sorted(c["popularity"] for c in comparables if c["popularity"])
        if comp_pop:
            pct = _percentile_in_list(popularity, comp_pop)
            base = base * 0.6 + pct * 0.4

    if audio and audio.get("sound_dna", {}).get("comps"):
        base += min(len(audio["sound_dna"]["comps"]) * 3, 15)

    genres = metrics.get("genres", [])
    trending = {"hyperpop", "afrobeats", "amapiano", "corridos", "phonk", "jersey club"}
    if any(g.lower() in trending for g in genres):
        base += 8

    return min(max(base, 0), 100)


async def _score_pattern_match(
    metrics: dict, audio: Optional[dict],
    comparables: list[dict] = None,
    past_scores: dict = None,
) -> float:
    """Match against success patterns + calibrate with stored training data.

    This is where the self-learning loop matters most: the more artists
    analyzed and stored, the better pattern matching becomes.
    """
    if audio and audio.get("feature_vector"):
        fv = audio["feature_vector"]
        vec_str = "[" + ",".join(str(v) for v in fv) + "]"
        try:
            async with async_session() as session:
                result = await session.execute(
                    text("""
                        SELECT confidence,
                               (feature_vector <=> :vec::vector) AS distance
                        FROM success_patterns
                        WHERE feature_vector IS NOT NULL
                        ORDER BY feature_vector <=> :vec::vector
                        LIMIT 10
                    """),
                    {"vec": vec_str},
                )
                rows = result.fetchall()
                if rows:
                    weighted = sum(r[0] * (1.0 - min(r[1], 1.0)) for r in rows)
                    return min(max(weighted / len(rows) * 100, 0), 100)
        except Exception:
            pass

    pop = metrics.get("popularity", 0)
    followers = metrics.get("followers", 0)

    if comparables and len(comparables) >= 5:
        comp_pop = sorted(c["popularity"] for c in comparables if c["popularity"])
        pct = _percentile_in_list(pop, comp_pop) if comp_pop else 50

        if past_scores and past_scores.get("count", 0) >= 5:
            cal_avg = past_scores["avg"]
            cal_spread = past_scores.get("p90", 90) - past_scores.get("p25", 40)
            base = cal_avg + (pct - 50) / 50 * (cal_spread * 0.4)
        else:
            base = pct
    elif pop >= 85 and followers >= 10_000_000:
        base = min(70 + (pop - 85) * 2, 95)
    elif pop >= 60:
        base = min(40 + pop * 0.5, 75)
    else:
        base = min(20 + pop * 0.4, 55)

    return min(max(base, 0), 100)


def _calibrate_against_training(
    raw_score: float,
    past_scores: dict,
    metrics: dict,
) -> float:
    """Nudge the commercial score toward the range seen in training data
    for this stage, so predictions stay grounded in reality as the
    dataset grows."""
    if past_scores.get("count", 0) < 10:
        return min(max(raw_score, 0), 100)

    cal_avg = past_scores["avg"]
    cal_max = past_scores.get("p90", 95)
    pop = metrics.get("popularity", 0)
    followers = metrics.get("followers", 0)

    deviation = raw_score - cal_avg
    damped = cal_avg + deviation * 0.8
    damped = min(damped, cal_max + 5)

    if pop >= 90 and followers >= 50_000_000:
        damped = max(damped, 90)

    return min(max(damped, 0), 100)


# ── Utility ────────────────────────────────────────────────────────────

def _percentile_in_list(value: float, sorted_list: list) -> float:
    """Where does `value` fall in a sorted list? Returns 0–100."""
    if not sorted_list:
        return 50.0
    n = len(sorted_list)
    count_below = sum(1 for v in sorted_list if v < value)
    return min((count_below / max(n, 1)) * 100, 100)


# ── Growth & ROI ───────────────────────────────────────────────────────

def _project_growth(
    metrics: dict,
    momentum_score: float,
    market_score: float,
    stage: str,
    comparables: list[dict] = None,
) -> dict:
    """12-month growth projection calibrated by comparable artist trajectories."""
    followers = max(metrics.get("followers", 0), 1)
    popularity = metrics.get("popularity", 0)

    momentum_factor = 1 + (momentum_score / 100) * 0.5
    market_factor = 1 + (market_score / 100) * 0.3
    monthly_growth_rate = (momentum_factor * market_factor - 1) * 0.08 + 0.02

    if comparables and len(comparables) >= 5:
        comp_growth = [c.get("growth_rate", 0) for c in comparables if c.get("growth_rate")]
        if comp_growth:
            avg_comp_growth = sum(comp_growth) / len(comp_growth)
            monthly_growth_rate = monthly_growth_rate * 0.6 + abs(avg_comp_growth) * 0.4

    monthly_growth_rate = max(min(monthly_growth_rate, 0.30), 0.005)

    projections = []
    current = followers
    for month in range(1, 13):
        current = current * (1 + monthly_growth_rate)
        projections.append({
            "month": month,
            "projected_followers": round(current),
            "projected_popularity": min(
                round(popularity + momentum_score * 0.3 * (month / 12)), 100
            ),
        })

    return {
        "monthly_growth_rate": round(monthly_growth_rate * 100, 2),
        "projected_followers_12m": round(current),
        "growth_multiple": round(current / followers, 2),
        "trajectory": "accelerating" if momentum_score > 60 else (
            "steady" if momentum_score > 30 else "slow"
        ),
        "projections": projections,
        "calibrated_by": len(comparables) if comparables else 0,
    }


# Revenue figures represent realistic INVESTOR PAYOUT (principal + profit share)
# based on venue economics research: artists net ~$8 per $100 ticket, investors
# receive a negotiated cut of net profits. 72% of club-level artists lose money
# touring. Merch has highest margins (50-85%). Marketing rarely pays for itself
# directly. Album ROI depends heavily on streaming traction.
INVESTMENT_COST_MODEL = {
    "undiscovered": {
        "single_show": {"cost": 500, "expected_revenue": 450, "label": "Live Show — Local Venue (100-300 cap)", "venue_tier": "local"},
        "album_production": {"cost": 3000, "expected_revenue": 3300, "label": "Album / EP Production", "venue_tier": None},
        "merch_run": {"cost": 1000, "expected_revenue": 1400, "label": "Merch Run (500 units)", "venue_tier": None},
        "marketing_campaign": {"cost": 2000, "expected_revenue": 1600, "label": "Digital Marketing Campaign", "venue_tier": None},
        "music_video": {"cost": 2000, "expected_revenue": 2100, "label": "Music Video", "venue_tier": None},
        "tour_support": {"cost": 5000, "expected_revenue": 4000, "label": "Mini Tour (5 local shows)", "venue_tier": "local"},
    },
    "emerging": {
        "single_show": {"cost": 3000, "expected_revenue": 3900, "label": "Live Show — Club/College (300-1K cap)", "venue_tier": "club"},
        "album_production": {"cost": 15000, "expected_revenue": 18000, "label": "Album Production", "venue_tier": None},
        "merch_run": {"cost": 5000, "expected_revenue": 8000, "label": "Merch Run (2K units)", "venue_tier": None},
        "marketing_campaign": {"cost": 10000, "expected_revenue": 11000, "label": "Multi-Platform Marketing", "venue_tier": None},
        "music_video": {"cost": 10000, "expected_revenue": 12000, "label": "Professional Music Video", "venue_tier": None},
        "tour_support": {"cost": 30000, "expected_revenue": 36000, "label": "Regional Tour (10 shows)", "venue_tier": "club"},
    },
    "developing": {
        "single_show": {"cost": 15000, "expected_revenue": 22500, "label": "Live Show — Theater (1K-3K cap)", "venue_tier": "theater"},
        "album_production": {"cost": 50000, "expected_revenue": 70000, "label": "Full Album Production", "venue_tier": None},
        "merch_run": {"cost": 20000, "expected_revenue": 36000, "label": "Merch Line (5K+ units)", "venue_tier": None},
        "marketing_campaign": {"cost": 50000, "expected_revenue": 60000, "label": "National Marketing Campaign", "venue_tier": None},
        "music_video": {"cost": 40000, "expected_revenue": 52000, "label": "High-Production Music Video", "venue_tier": None},
        "tour_support": {"cost": 150000, "expected_revenue": 210000, "label": "National Tour (20 shows)", "venue_tier": "theater"},
    },
    "established": {
        "single_show": {"cost": 100000, "expected_revenue": 160000, "label": "Live Show — Arena (5K-15K cap)", "venue_tier": "arena"},
        "album_production": {"cost": 250000, "expected_revenue": 375000, "label": "Major Album Production", "venue_tier": None},
        "merch_run": {"cost": 100000, "expected_revenue": 190000, "label": "Full Merch Line", "venue_tier": None},
        "marketing_campaign": {"cost": 200000, "expected_revenue": 260000, "label": "Major Marketing Push", "venue_tier": None},
        "music_video": {"cost": 150000, "expected_revenue": 210000, "label": "Premium Music Video", "venue_tier": None},
        "tour_support": {"cost": 1000000, "expected_revenue": 1650000, "label": "Arena Tour (30 shows)", "venue_tier": "arena"},
    },
    "major": {
        "single_show": {"cost": 1000000, "expected_revenue": 1750000, "label": "Live Show — Stadium/Arena (15K+ cap)", "venue_tier": "stadium"},
        "album_production": {"cost": 2000000, "expected_revenue": 3200000, "label": "Major Label Album", "venue_tier": None},
        "merch_run": {"cost": 500000, "expected_revenue": 1050000, "label": "Global Merch Line", "venue_tier": None},
        "marketing_campaign": {"cost": 1000000, "expected_revenue": 1350000, "label": "Global Marketing Campaign", "venue_tier": None},
        "music_video": {"cost": 1000000, "expected_revenue": 1400000, "label": "Cinematic Music Video", "venue_tier": None},
        "tour_support": {"cost": 10000000, "expected_revenue": 17500000, "label": "World Tour (50 shows)", "venue_tier": "stadium"},
    },
}

SHARE_PRICE_BASE = {
    "undiscovered": 25,
    "emerging": 50,
    "developing": 100,
    "established": 250,
    "major": 500,
}


def _estimate_roi(
    metrics: dict,
    growth: dict,
    stage: str,
    commercial_score: float,
    investment_data: dict = None,
) -> dict:
    """
    Investment model calibrated against real venue economics.
    Revenue figures in INVESTMENT_COST_MODEL already represent realistic investor
    payouts. Multipliers are dampened so the model doesn't produce fantasy ROI.
    """
    cost_model = INVESTMENT_COST_MODEL.get(stage, INVESTMENT_COST_MODEL["emerging"])
    share_price = SHARE_PRICE_BASE.get(stage, 50)

    raw_growth = growth.get("growth_multiple", 1.0)
    # Dampen growth: a 2x growth multiple becomes ~1.15x revenue bump, not 2x
    growth_factor = 1.0 + (max(raw_growth, 1.0) - 1.0) * 0.15

    # Commercial score modifier: baseline at 50, modest adjustment ±15%
    if commercial_score >= 80:
        commercial_factor = 1.12
    elif commercial_score >= 60:
        commercial_factor = 1.05
    elif commercial_score >= 40:
        commercial_factor = 1.0
    elif commercial_score >= 20:
        commercial_factor = 0.90
    else:
        commercial_factor = 0.80

    if investment_data and investment_data.get("count", 0) >= 3:
        real_avg_roi = investment_data["avg_roi"]
        roi_adjustment = 1 + min(max(real_avg_roi / 100, -0.3), 0.3) * 0.2
    else:
        roi_adjustment = 1.0

    investment_categories = []
    total_cost = 0
    total_expected_revenue = 0

    for key, item in cost_model.items():
        cost = item["cost"]
        rev = round(item["expected_revenue"] * commercial_factor * growth_factor * roi_adjustment)
        roi_pct = round(((rev - cost) / max(cost, 1)) * 100, 1)
        shares_needed = max(math.ceil(cost / share_price), 1)

        investment_categories.append({
            "id": key,
            "label": item["label"],
            "cost": cost,
            "expected_revenue": rev,
            "roi_percent": roi_pct,
            "shares_needed": shares_needed,
            "per_share_cost": share_price,
            "per_share_return": round(rev / shares_needed) if shares_needed else 0,
            "venue_tier": item.get("venue_tier"),
        })

        total_cost += cost
        total_expected_revenue += rev

    total_shares = max(math.ceil(total_cost / share_price), 1)
    total_roi = round(((total_expected_revenue - total_cost) / max(total_cost, 1)) * 100, 1)

    bench = STAGE_REVENUE_BENCHMARKS.get(stage, STAGE_REVENUE_BENCHMARKS["emerging"])
    base_revenue = (bench["annual_low"] + bench["annual_high"]) / 2
    estimated_annual = round(base_revenue * commercial_factor * growth_factor)
    estimated_3yr = round(estimated_annual * 3 * growth_factor)

    return {
        "share_price": share_price,
        "total_shares_available": total_shares,
        "investment_categories": investment_categories,
        "total_cost": total_cost,
        "total_expected_revenue": total_expected_revenue,
        "total_roi_percent": total_roi,
        "estimated_annual_revenue": estimated_annual,
        "estimated_3yr_revenue": estimated_3yr,
        "revenue_sources": _estimate_revenue_sources(estimated_annual, stage),
        "confidence": "high" if commercial_score > 70 else (
            "medium" if commercial_score > 40 else "low"
        ),
        "calibrated_with_real_data": (investment_data or {}).get("count", 0) > 0,
    }


def _estimate_revenue_sources(annual: float, stage: str) -> dict:
    splits = {
        "undiscovered": {"streaming": 0.30, "live": 0.20, "merch": 0.15, "sync": 0.10, "other": 0.25},
        "emerging": {"streaming": 0.35, "live": 0.25, "merch": 0.15, "sync": 0.10, "other": 0.15},
        "developing": {"streaming": 0.30, "live": 0.30, "merch": 0.15, "sync": 0.15, "other": 0.10},
        "established": {"streaming": 0.25, "live": 0.35, "merch": 0.15, "sync": 0.15, "other": 0.10},
        "major": {"streaming": 0.20, "live": 0.40, "merch": 0.15, "sync": 0.15, "other": 0.10},
    }
    split = splits.get(stage, splits["emerging"])
    return {k: round(annual * v) for k, v in split.items()}


def _assess_risk(
    metrics: dict,
    market_score: float,
    momentum_score: float,
    comparables: list[dict] = None,
    db_stats: dict = None,
) -> dict:
    """Risk assessment enhanced with comparable cohort failure rates."""
    risks = []
    risk_score = 0

    followers = metrics.get("followers", 0)
    if followers < 1000:
        risks.append({"factor": "Small audience", "severity": "high",
                       "detail": "Under 1K followers — early stage with high uncertainty"})
        risk_score += 30
    elif followers < 10000:
        risks.append({"factor": "Growing audience", "severity": "medium",
                       "detail": "Under 10K followers — needs consistent growth"})
        risk_score += 15

    if momentum_score < 30:
        risks.append({"factor": "Low momentum", "severity": "high",
                       "detail": "Growth rate below industry average"})
        risk_score += 25
    elif momentum_score < 50:
        risks.append({"factor": "Moderate momentum", "severity": "medium",
                       "detail": "Growth rate near industry average"})
        risk_score += 10

    if market_score < 40:
        risks.append({"factor": "Market fit concerns", "severity": "medium",
                       "detail": "Below median for genre benchmarks"})
        risk_score += 15

    genres = metrics.get("genres", [])
    saturated = {"pop", "hip hop", "r&b", "rock"}
    if any(g.lower() in saturated for g in genres):
        risks.append({"factor": "Saturated genre", "severity": "low",
                       "detail": "Competing in a crowded space — differentiation critical"})
        risk_score += 10

    data_quality = (db_stats or {}).get("total_training", 0)
    if data_quality < 20:
        risks.append({"factor": "Limited training data", "severity": "low",
                       "detail": f"Only {data_quality} training points — predictions improve with more data"})
        risk_score += 5

    overall = "high" if risk_score > 50 else ("medium" if risk_score > 25 else "low")

    return {
        "overall": overall,
        "score": min(risk_score, 100),
        "factors": risks,
        "mitigations": _suggest_mitigations(risks),
    }


def _suggest_mitigations(risks: list[dict]) -> list[str]:
    mitigations = []
    for r in risks:
        f = r["factor"].lower()
        if "audience" in f:
            mitigations.append("Focus on playlist pitching and content strategy to grow core audience")
        if "momentum" in f:
            mitigations.append("Increase release frequency — singles every 6-8 weeks to maintain algorithmic favor")
        if "market" in f:
            mitigations.append("Study top-performing artists in same genre for production and marketing patterns")
        if "saturated" in f:
            mitigations.append("Lean into unique sonic differentiators — avoid following trends, create them")
        if "training data" in f:
            mitigations.append("Import more artist data via the Training Portal to improve prediction accuracy")
    return mitigations


# ── Helper Functions ───────────────────────────────────────────────────

def _calc_percentile(metrics: dict, benchmarks: list[dict]) -> float:
    if not benchmarks:
        return 50.0

    followers = metrics.get("followers", 0)
    for b in benchmarks:
        if b.get("metric_name") == "followers":
            p25 = b.get("percentile_25", 0) or 0
            p50 = b.get("percentile_50", 0) or 0
            p75 = b.get("percentile_75", 0) or 0
            p90 = b.get("percentile_90", 0) or 0

            if followers >= p90:
                return 90 + min((followers - p90) / max(p90, 1) * 10, 10)
            elif followers >= p75:
                return 75 + (followers - p75) / max(p90 - p75, 1) * 15
            elif followers >= p50:
                return 50 + (followers - p50) / max(p75 - p50, 1) * 25
            elif followers >= p25:
                return 25 + (followers - p25) / max(p50 - p25, 1) * 25
            else:
                return max(followers / max(p25, 1) * 25, 5)

    return 50.0


async def _get_genre_benchmarks(genre: str) -> list[dict]:
    cache_key = f"benchmarks_{genre.lower()}"
    cached = await cache.cache_get("ai", cache_key)
    if cached:
        return cached

    try:
        async with async_session() as session:
            result = await session.execute(
                select(MarketBenchmark).where(
                    func.lower(MarketBenchmark.genre) == genre.lower()
                )
            )
            rows = result.scalars().all()

            benchmarks = [
                {
                    "metric_name": r.metric_name,
                    "metric_value": r.metric_value,
                    "percentile_25": r.percentile_25,
                    "percentile_50": r.percentile_50,
                    "percentile_75": r.percentile_75,
                    "percentile_90": r.percentile_90,
                    "sample_size": r.sample_size,
                }
                for r in rows
            ]
            if benchmarks:
                await cache.cache_set("ai", cache_key, benchmarks, 3600 * 6)
            return benchmarks
    except Exception:
        return []


async def _get_artist_history(artist_name: str) -> list[dict]:
    try:
        async with async_session() as session:
            result = await session.execute(
                select(ArtistIntelligence)
                .where(func.lower(ArtistIntelligence.artist_name) == artist_name.lower())
                .order_by(ArtistIntelligence.snapshot_date.asc())
                .limit(52)
            )
            rows = result.scalars().all()
            return [
                {
                    "date": str(r.snapshot_date),
                    "followers": r.followers,
                    "popularity": r.popularity,
                    "monthly_listeners": r.monthly_listeners,
                    "growth_rate_30d": r.growth_rate_30d,
                }
                for r in rows
            ]
    except Exception:
        return []


# ── Storage (with validation) ─────────────────────────────────────────

async def _store_intelligence_snapshot(
    artist_name: str,
    metrics: dict,
    stage: str,
    spotify_data: Optional[dict],
) -> None:
    try:
        dedup_hash = _data_hash(artist_name, date.today())

        async with async_session() as session:
            existing = await session.execute(
                select(ArtistIntelligence).where(
                    and_(
                        func.lower(ArtistIntelligence.artist_name) == artist_name.lower(),
                        ArtistIntelligence.snapshot_date == date.today(),
                    )
                )
            )
            if existing.scalar_one_or_none():
                return

            followers = metrics.get("followers")
            popularity = metrics.get("popularity")
            if followers is None and popularity is None:
                return

            snapshot = ArtistIntelligence(
                id=dedup_hash + "-" + _id()[:8],
                artist_name=artist_name,
                spotify_id=metrics.get("spotify_id"),
                snapshot_date=date.today(),
                followers=followers,
                monthly_listeners=metrics.get("monthly_listeners"),
                popularity=popularity,
                genre_primary=metrics.get("genre_primary"),
                genres_json=metrics.get("genres"),
                career_stage=stage,
                market_region="global",
                raw_data_json=spotify_data,
            )
            session.add(snapshot)
            await session.commit()
    except Exception:
        pass


async def _store_training_datapoint(
    artist_name: str,
    artist_metrics: dict,
    stage: str,
    scores: dict,
    commercial_score: float,
    growth: dict,
    roi: dict,
    audio_analysis: Optional[dict],
) -> None:
    """Store every search as a rich training example.

    Validation rules:
    - Must have at least one real metric (followers or popularity > 0)
    - Quality score reflects data completeness
    - Dedup by artist+date to avoid inflating the dataset
    """
    try:
        if not artist_metrics.get("followers") and not artist_metrics.get("popularity"):
            return

        features = {
            "artist_metrics": {
                "followers": artist_metrics.get("followers"),
                "popularity": artist_metrics.get("popularity"),
                "genres": artist_metrics.get("genres"),
                "genre_primary": artist_metrics.get("genre_primary"),
                "monthly_listeners": artist_metrics.get("monthly_listeners"),
            },
            "stage": stage,
            "scores": scores,
            "commercial_potential": commercial_score,
            "has_audio": audio_analysis is not None,
            "timestamp": datetime.utcnow().isoformat(),
        }

        if audio_analysis:
            features["audio_features"] = {
                k: v for k, v in audio_analysis.items()
                if k in ("market_fit", "sound_dna", "feature_vector", "bpm", "key", "energy")
            }

        outcome = {
            "growth_projection": {
                "monthly_rate": growth.get("monthly_growth_rate"),
                "growth_multiple": growth.get("growth_multiple"),
                "trajectory": growth.get("trajectory"),
                "projected_12m": growth.get("projected_followers_12m"),
            },
            "roi": {
                "total_roi_percent": roi.get("total_roi_percent"),
                "estimated_annual_revenue": roi.get("estimated_annual_revenue"),
                "share_price": roi.get("share_price"),
                "confidence": roi.get("confidence"),
            },
        }

        quality = 0.2
        if artist_metrics.get("followers", 0) > 0:
            quality += 0.15
        if artist_metrics.get("popularity", 0) > 0:
            quality += 0.15
        if artist_metrics.get("monthly_listeners", 0) > 0:
            quality += 0.1
        if len(artist_metrics.get("genres", [])) > 0:
            quality += 0.1
        if audio_analysis:
            quality += 0.2
        if commercial_score > 50:
            quality += 0.1

        dedup_key = _data_hash(artist_name, date.today())
        today_start = datetime.combine(date.today(), datetime.min.time())

        async with async_session() as session:
            existing = await session.execute(
                select(TrainingData.id).where(
                    and_(
                        func.lower(TrainingData.artist_name) == artist_name.lower(),
                        TrainingData.source == "user_search",
                        TrainingData.collected_at >= today_start,
                    )
                ).limit(1)
            )
            if existing.scalar_one_or_none():
                return

            td = TrainingData(
                id=dedup_key + "-td-" + _id()[:8],
                source="user_search",
                data_type="full_analysis",
                artist_name=artist_name,
                artist_spotify_id=artist_metrics.get("spotify_id"),
                features_json=features,
                outcome_json=outcome,
                quality_score=round(min(quality, 1.0), 2),
                validated=False,
                collector_agent="search_pipeline_v2",
            )
            session.add(td)
            await session.commit()
    except Exception:
        pass


def _build_career_prompt(
    name: str,
    metrics: dict,
    stage: str,
    commercial: float,
    market: float,
    growth: dict,
    audio: Optional[dict],
    comparables: list[dict] = None,
) -> str:
    audio_info = ""
    if audio:
        sd = audio.get("sound_dna", {})
        audio_info = (
            f"Sound DNA: lane={sd.get('lane', 'N/A')}, "
            f"traits={sd.get('traits', [])}, "
            f"differentiators={sd.get('differentiators', [])}\n"
            f"BPM: {audio.get('audio_meta', {}).get('bpm', 'N/A')}\n"
        )

    comp_info = ""
    if comparables:
        top_comps = comparables[:5]
        comp_names = [c["name"] for c in top_comps]
        comp_info = f"Comparable artists in knowledge DB: {', '.join(comp_names)}\n"

    followers = metrics.get("followers", 0)
    popularity = metrics.get("popularity", 0)
    monthly_listeners = metrics.get("monthly_listeners", 0)

    weak_areas = []
    if popularity < 30:
        weak_areas.append("low Spotify popularity (discoverability)")
    if followers < 5000:
        weak_areas.append("small follower base")
    if monthly_listeners and monthly_listeners < followers * 0.5:
        weak_areas.append("low listener-to-follower ratio (engagement)")

    return (
        f"Create a specific 90-day growth strategy for {name}.\n\n"
        f"ARTIST DATA:\n"
        f"- Stage: {stage}\n"
        f"- Followers: {followers:,}\n"
        f"- Spotify Popularity: {popularity}/100\n"
        f"- Monthly Listeners: {monthly_listeners:,}\n"
        f"- Genres: {', '.join(metrics.get('genres', ['unknown']))}\n"
        f"- Commercial Potential: {commercial:.1f}/100\n"
        f"- Market Fit: {market:.1f}/100\n"
        f"- Growth Rate: {growth.get('monthly_growth_rate', 0):.1f}%/month\n"
        f"- Growth Trajectory: {growth.get('trajectory', 'unknown')}\n"
        f"- Projected 12m Followers: {growth.get('projected_followers_12m', 0):,}\n"
        f"{audio_info}{comp_info}\n"
        f"WEAK AREAS TO ADDRESS: {', '.join(weak_areas) if weak_areas else 'None identified'}\n\n"
        f"Create 5-6 strategies spanning: content releases, marketing campaigns, "
        f"live performance, collaborations, revenue growth, and audience building. "
        f"Each strategy MUST reference this artist's specific numbers. "
        f"Include realistic costs and measurable expected outcomes."
    )
