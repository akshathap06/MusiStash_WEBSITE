"""Musistash API Gateway — lean orchestrator for the self-hosted stack.

Replaces the ~4400-line legacy backend with a focused set of endpoints that
coordinate: C++ audio engine, PostgreSQL learning DB, Redis cache,
Ollama local LLM, and MusicBrainz free metadata.
"""

from dotenv import load_dotenv
load_dotenv()

import asyncio
import hashlib
import logging
import os
from contextlib import asynccontextmanager
from typing import Optional

from pathlib import Path

from fastapi import FastAPI, Request, UploadFile, File, Form, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from models.database import engine, Base
from services import (
    aie_client,
    musicbrainz,
    ollama_client,
    cache,
    learning_db,
    predictor,
    spotify_client,
    gemini_client,
)

logger = logging.getLogger("musistash")

DISCOVERY_INTERVAL_HOURS = int(os.getenv("DISCOVERY_INTERVAL_HOURS", "12"))
DISCOVERY_MAX_ARTISTS = int(os.getenv("DISCOVERY_MAX_ARTISTS", "1000"))
DISCOVERY_AUTO_START = os.getenv("DISCOVERY_AUTO_START", "false").lower() == "true"

_scheduler_task: Optional[asyncio.Task] = None


async def _discovery_scheduler():
    """Background loop that runs the discovery agent on an interval."""
    from services.discovery_agent import run_discovery
    await asyncio.sleep(60)
    while True:
        try:
            logger.info("Scheduled discovery run starting (max %d artists)", DISCOVERY_MAX_ARTISTS)
            result = await run_discovery(max_artists=DISCOVERY_MAX_ARTISTS)
            logger.info("Scheduled discovery complete: %s stored", result.get("strategies", {}).get("stored", 0))
        except Exception as e:
            logger.error("Scheduled discovery failed: %s", e)
        await asyncio.sleep(DISCOVERY_INTERVAL_HOURS * 3600)


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _scheduler_task
    try:
        async with engine.begin() as conn:
            import models.knowledge_db  # noqa: F401 — register tables
            try:
                await conn.run_sync(Base.metadata.create_all, checkfirst=True)
            except Exception as e:
                logger.warning("create_all partial failure (likely existing objects): %s", e)
        app.state.db_available = True
        logger.info("Database connected successfully")
    except Exception as e:
        app.state.db_available = False
        logger.warning("Database unavailable at startup — running in degraded mode: %s", e)
    if DISCOVERY_AUTO_START and getattr(app.state, "db_available", False):
        _scheduler_task = asyncio.create_task(_discovery_scheduler())
        logger.info("Discovery scheduler started (every %dh, max %d artists)",
                     DISCOVERY_INTERVAL_HOURS, DISCOVERY_MAX_ARTISTS)
    yield
    if _scheduler_task:
        _scheduler_task.cancel()
    try:
        await cache.close()
    except Exception:
        pass
    try:
        await engine.dispose()
    except Exception:
        pass


app = FastAPI(
    title="Musistash API Gateway",
    version="3.0.0",
    description="MusiStash AI — Self-hosted audio intelligence platform",
    lifespan=lifespan,
)

from routes.ai_routes import router as ai_router
from routes.training_routes import router as training_router
app.include_router(ai_router)
app.include_router(training_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health ─────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    db_ok = getattr(app.state, "db_available", False)

    redis_ok = False
    try:
        r = await cache.get_redis()
        await asyncio.wait_for(r.ping(), timeout=2)
        redis_ok = True
    except Exception:
        pass

    return {
        "status": "ok",
        "services": {
            "gemini": gemini_client.is_configured(),
            "spotify": spotify_client.is_configured(),
            "redis": redis_ok,
            "postgres": db_ok,
        },
    }


# ── Audio Analysis (primary endpoint) ─────────────────────────────────

@app.post("/api/agent/upload-track")
async def upload_track(
    file: UploadFile = File(...),
    city: Optional[str] = Form(None),
    goal: Optional[str] = Form(None),
    tags: Optional[str] = Form(None),
    artist_name: Optional[str] = Form(None),
):
    """Upload audio for full analysis via C++ engine + learning DB."""
    audio_bytes = await file.read()
    audio_hash = hashlib.sha256(audio_bytes).hexdigest()

    # 1. Check Redis cache
    cached = await cache.get_analysis_cache(audio_hash)
    if cached:
        return cached

    # 2. Check DB for previous analysis of same audio
    db_result = await learning_db.get_analysis_by_hash(audio_hash)
    if db_result:
        await cache.set_analysis_cache(audio_hash, db_result)
        return db_result

    # 3. Analyze via C++ engine
    tag_list = [t.strip() for t in tags.split(",")] if tags else None
    try:
        result = await aie_client.analyze_audio(
            audio_bytes=audio_bytes,
            filename=file.filename or "upload.mp3",
            city=city,
            goal=goal,
            tags=tag_list,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Engine error: {e}")

    # 4. Learning-enhanced score adjustment
    fv = result.get("feature_vector", [])
    raw_score = result.get("market_fit", {}).get("total", 0)

    if fv:
        prediction = await predictor.adjust_market_fit(raw_score, fv)
        result["prediction"] = prediction

    # 5. Store in learning DB
    artist_profile_id = None
    if artist_name:
        artist_profile_id = await learning_db.get_or_create_artist_profile(
            name=artist_name, genres=tag_list,
        )

    analysis_id = await learning_db.store_analysis(
        audio_hash=audio_hash,
        feature_vector=fv,
        analysis_result=result,
        artist_profile_id=artist_profile_id,
    )

    ext = os.path.splitext(file.filename or "")[1].lstrip(".")
    await learning_db.store_track(
        audio_hash=audio_hash,
        filename=file.filename or "upload",
        fmt=ext or "mp3",
        file_size=len(audio_bytes),
        analysis_id=analysis_id,
    )

    result["analysis_id"] = analysis_id

    # 6. Enrich with Gemini insights if available
    if gemini_client.is_configured():
        try:
            insights = await gemini_client.analyze_track_insights(result)
            result["gemini_insights"] = insights
        except Exception:
            pass

    # 7. Auto-catalog if high score
    if fv and await predictor.should_add_to_catalog(raw_score):
        await learning_db.add_to_catalog(
            track_name=file.filename or "unknown",
            artist_name=artist_name or "unknown",
            feature_vector=fv,
            genres=tag_list,
            market_fit_score=raw_score,
        )

    # 8. Cache
    await cache.set_analysis_cache(audio_hash, result)

    return result


@app.post("/api/trial/analyze-audio")
async def trial_analyze_audio(file: UploadFile = File(...)):
    """Simplified audio analysis (no profile data)."""
    audio_bytes = await file.read()
    audio_hash = hashlib.sha256(audio_bytes).hexdigest()

    cached = await cache.get_analysis_cache(audio_hash)
    if cached:
        return cached

    try:
        result = await aie_client.analyze_audio(
            audio_bytes=audio_bytes,
            filename=file.filename or "upload.mp3",
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Engine error: {e}")

    fv = result.get("feature_vector", [])
    if fv:
        prediction = await predictor.adjust_market_fit(
            result.get("market_fit", {}).get("total", 0), fv
        )
        result["prediction"] = prediction

        await learning_db.store_analysis(
            audio_hash=audio_hash,
            feature_vector=fv,
            analysis_result=result,
        )

    await cache.set_analysis_cache(audio_hash, result)
    return result


# ── Artist Analysis (MusicBrainz + historical) ────────────────────────

@app.get("/analyze-artist/{artist_name}")
async def analyze_artist(artist_name: str):
    """Analyze an artist using MusicBrainz + Spotify + LLM insights."""
    mb_data = await musicbrainz.search_artist(artist_name)
    sp_data = await spotify_client.search_artist(artist_name) if spotify_client.is_configured() else None

    if not mb_data and not sp_data:
        raise HTTPException(status_code=404, detail="Artist not found")

    name = (sp_data or mb_data or {}).get("name", artist_name)
    genres = (sp_data or {}).get("genres") or (mb_data or {}).get("genres", [])

    profile_id = await learning_db.get_or_create_artist_profile(
        name=name,
        mbid=(mb_data or {}).get("mbid"),
        genres=genres,
        location=(mb_data or {}).get("area") or (mb_data or {}).get("country"),
        musicbrainz_json=mb_data,
    )

    bio = await ollama_client.generate_artist_bio(
        artist_name=name,
        genres=genres,
        market_fit_score=0,
        traits=[],
    )

    top_tracks = []
    albums = []
    if sp_data and sp_data.get("id"):
        top_tracks = await spotify_client.get_top_tracks(sp_data["id"])
        albums = await spotify_client.get_albums(sp_data["id"])

    market_stats = None
    if sp_data:
        market_stats = {
            "popularity": sp_data.get("popularity"),
            "followers": sp_data.get("followers"),
            "spotify_url": sp_data.get("spotify_url"),
            "image_url": sp_data.get("image_url"),
        }

    return {
        "artist": {**(mb_data or {}), **(sp_data or {})},
        "profile_id": profile_id,
        "bio": bio,
        "market_stats": market_stats,
        "top_tracks": top_tracks,
        "albums": albums,
        "recordings": await musicbrainz.search_recordings(artist_name),
    }


# ── Venue Recommendations ─────────────────────────────────────────────

@app.post("/api/agent/venue-recommendations")
async def venue_recommendations(
    analysis_id: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
):
    """Get venue recommendations from a past analysis."""
    if not analysis_id:
        raise HTTPException(status_code=400, detail="analysis_id required")

    # The C++ engine already produces venue recommendations in the analysis
    # Retrieve from DB
    from sqlalchemy import select
    from models.database import async_session, Analysis
    async with async_session() as session:
        result = await session.execute(
            select(Analysis).where(Analysis.id == analysis_id)
        )
        analysis = result.scalar_one_or_none()
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found")

        return {
            "venues": analysis.venues_json or [],
            "analysis_id": analysis_id,
        }


# ── Email Drafts (via Ollama LLM) ─────────────────────────────────────

class EmailDraftRequest(BaseModel):
    artist_name: str
    recipient_type: str
    context: dict = {}


@app.post("/api/agent/email-drafts")
async def email_drafts(req: EmailDraftRequest):
    """Generate outreach email drafts using local LLM."""
    draft = await ollama_client.generate_email_draft(
        artist_name=req.artist_name,
        recipient_type=req.recipient_type,
        context=req.context,
    )
    return {"draft": draft, "model": ollama_client.OLLAMA_MODEL}


# ── Financial Plan (via Ollama LLM) ───────────────────────────────────

class FinancialPlanRequest(BaseModel):
    artist_name: str
    market_fit_score: float = 50.0
    current_stage: str = "emerging"
    genres: list[str] = []


@app.post("/api/ai-manager/financial-plan")
async def financial_plan(req: FinancialPlanRequest):
    plan = await ollama_client.generate_financial_plan(
        artist_name=req.artist_name,
        market_fit_score=req.market_fit_score,
        current_stage=req.current_stage,
        genres=req.genres,
    )
    return {"plan": plan, "model": ollama_client.OLLAMA_MODEL}


# ── Feedback (learning loop input) ────────────────────────────────────

class FeedbackRequest(BaseModel):
    analysis_id: str
    outcome_type: str
    outcome_value: Optional[float] = None
    notes: Optional[str] = None


@app.post("/api/feedback")
async def submit_feedback(req: FeedbackRequest):
    """Submit feedback on a past analysis — feeds the learning loop."""
    feedback_id = await learning_db.submit_feedback(
        analysis_id=req.analysis_id,
        outcome_type=req.outcome_type,
        outcome_value=req.outcome_value,
        notes=req.notes,
    )

    # Auto-catalog tracks with positive feedback
    if req.outcome_value and req.outcome_value > 0.7:
        from sqlalchemy import select
        from models.database import async_session, Analysis
        async with async_session() as session:
            result = await session.execute(
                select(Analysis).where(Analysis.id == req.analysis_id)
            )
            analysis = result.scalar_one_or_none()
            if analysis and analysis.feature_vector is not None:
                fv = list(analysis.feature_vector)
                await learning_db.add_to_catalog(
                    track_name=f"feedback-{req.analysis_id[:8]}",
                    artist_name="feedback-sourced",
                    feature_vector=fv,
                    market_fit_score=analysis.market_fit_score,
                )

    return {"feedback_id": feedback_id, "status": "recorded"}


# ── Learning Stats ─────────────────────────────────────────────────────

@app.get("/api/learning/stats")
async def learning_stats():
    """Return aggregate learning system statistics."""
    return await learning_db.get_learning_stats()


# ── Similar Analyses (pgvector search) ─────────────────────────────────

@app.get("/api/similar-analyses")
async def similar_analyses(
    analysis_id: str = Query(...),
    k: int = Query(10, ge=1, le=50),
):
    """Find similar past analyses by feature vector similarity."""
    from sqlalchemy import select
    from models.database import async_session, Analysis
    async with async_session() as session:
        result = await session.execute(
            select(Analysis).where(Analysis.id == analysis_id)
        )
        analysis = result.scalar_one_or_none()
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found")
        if analysis.feature_vector is None:
            raise HTTPException(status_code=400, detail="No feature vector")

        fv = list(analysis.feature_vector)

    similar = await learning_db.find_similar_analyses(fv, k=k)
    return {"query_analysis_id": analysis_id, "similar": similar}


# ── Capabilities ───────────────────────────────────────────────────────

@app.get("/api/audio-analysis-capabilities")
async def capabilities():
    """Report what analysis capabilities are available."""
    return {
        "engine": "artist-intel-engine v0.1.0 (C++)",
        "features": 40,
        "feature_list": [
            "rms_mean", "rms_std", "zcr_mean", "zcr_std",
            "spectral_centroid_mean", "spectral_centroid_std",
            "spectral_rolloff_mean", "spectral_rolloff_std",
            "spectral_flux_mean", "spectral_flux_std",
            "dynamic_range", "energy_consistency",
            "mfcc_0", "mfcc_1", "mfcc_2", "mfcc_3", "mfcc_4",
            "mfcc_5", "mfcc_6", "mfcc_7", "mfcc_8", "mfcc_9",
            "mfcc_10", "mfcc_11", "mfcc_12",
            "chroma_C", "chroma_C#", "chroma_D", "chroma_D#",
            "chroma_E", "chroma_F", "chroma_F#", "chroma_G",
            "chroma_G#", "chroma_A", "chroma_A#", "chroma_B",
            "onset_rate", "bpm", "loudness_lufs",
        ],
        "scoring": ["sound_dna", "market_fit", "venue_ranking", "investor_matching"],
        "learning_db": True,
        "cache": "redis",
        "llm": ollama_client.OLLAMA_MODEL,
        "llm_fallback": "gemini" if gemini_client.is_configured() else None,
        "metadata_sources": ["musicbrainz", "spotify"] if spotify_client.is_configured() else ["musicbrainz"],
    }


# ── Spotify Endpoints ──────────────────────────────────────────────────

@app.get("/api/spotify/search-artist")
async def spotify_search(q: str = Query(...)):
    """Search for an artist on Spotify."""
    if not spotify_client.is_configured():
        raise HTTPException(status_code=503, detail="Spotify not configured")
    result = await spotify_client.search_artist(q)
    if not result:
        raise HTTPException(status_code=404, detail="Artist not found on Spotify")
    return result


@app.get("/api/spotify/artist/{artist_id}")
async def spotify_artist(artist_id: str):
    """Get Spotify artist details."""
    if not spotify_client.is_configured():
        raise HTTPException(status_code=503, detail="Spotify not configured")
    result = await spotify_client.get_artist(artist_id)
    if not result:
        raise HTTPException(status_code=404, detail="Artist not found")
    return result


@app.get("/api/spotify/artist/{artist_id}/top-tracks")
async def spotify_top_tracks(artist_id: str, market: str = Query("US")):
    """Get artist's top tracks from Spotify."""
    if not spotify_client.is_configured():
        raise HTTPException(status_code=503, detail="Spotify not configured")
    return await spotify_client.get_top_tracks(artist_id, market)


@app.get("/api/spotify/artist/{artist_id}/albums")
async def spotify_albums(artist_id: str):
    """Get artist's albums from Spotify."""
    if not spotify_client.is_configured():
        raise HTTPException(status_code=503, detail="Spotify not configured")
    return await spotify_client.get_albums(artist_id)


@app.get("/api/spotify/track/{track_id}")
async def spotify_track(track_id: str):
    """Get track details from Spotify."""
    if not spotify_client.is_configured():
        raise HTTPException(status_code=503, detail="Spotify not configured")
    result = await spotify_client.get_track(track_id)
    if not result:
        raise HTTPException(status_code=404, detail="Track not found")
    return result


# ── Gemini Insights ────────────────────────────────────────────────────

@app.post("/api/gemini/track-insights")
async def gemini_track_insights(analysis_data: dict):
    """Get rich AI insights for a track analysis via Gemini."""
    if not gemini_client.is_configured():
        raise HTTPException(status_code=503, detail="Gemini not configured")
    return await gemini_client.analyze_track_insights(analysis_data)


# ── Frontend Static Files ──────────────────────────────────────────────

DIST_DIR = Path(__file__).parent / "dist"

if DIST_DIR.is_dir():
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(request: Request, full_path: str):
        """Serve frontend SPA — return index.html for all non-API routes."""
        file_path = DIST_DIR / full_path
        if file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(DIST_DIR / "index.html")
