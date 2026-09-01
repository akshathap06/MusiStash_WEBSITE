"""MusiStash AI API routes.

Endpoints for the core AI intelligence engine: full analysis, artist intelligence,
growth projections, ROI estimates, career strategy, and training management.
"""

from typing import Optional

from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Query, BackgroundTasks
from pydantic import BaseModel

from services import musistash_ai, data_collector, aie_client, spotify_client, track_analysis_client

router = APIRouter(prefix="/api/ai", tags=["MusiStash AI"])


# ── Request Models ─────────────────────────────────────────────────────

class GrowthProjectionRequest(BaseModel):
    artist_name: str
    spotify_id: Optional[str] = None

class ROIEstimateRequest(BaseModel):
    artist_name: str
    investment_amount: Optional[float] = None
    spotify_id: Optional[str] = None

class CareerStrategyRequest(BaseModel):
    artist_name: str
    spotify_id: Optional[str] = None
    goals: Optional[str] = None


# ── Full Analysis ──────────────────────────────────────────────────────

@router.post("/analyze")
async def full_ai_analysis(
    file: Optional[UploadFile] = File(None),
    artist_name: str = Form(...),
    city: Optional[str] = Form(None),
    goals: Optional[str] = Form(None),
    tags: Optional[str] = Form(None),
):
    """Full MusiStash AI analysis — the flagship endpoint.

    Accepts optional audio file + artist name. Returns commercial potential,
    market fit, growth projections, ROI estimate, and career strategy.
    """
    audio_analysis = None

    if file:
        audio_bytes = await file.read()
        try:
            tag_list = [t.strip() for t in tags.split(",")] if tags else None
            audio_analysis = await aie_client.analyze_audio(
                audio_bytes=audio_bytes,
                filename=file.filename or "upload.mp3",
                city=city,
                goal=goals,
                tags=tag_list,
            )
        except Exception:
            pass

    spotify_data = None
    if spotify_client.is_configured():
        spotify_data = await spotify_client.search_artist(artist_name)

    result = await musistash_ai.full_analysis(
        artist_name=artist_name,
        audio_analysis=audio_analysis,
        spotify_data=spotify_data,
    )

    return result


@router.get("/artist-intelligence/{artist_name}")
async def artist_intelligence(artist_name: str):
    """Get comprehensive intelligence report for an artist.

    No audio needed — uses Spotify + knowledge DB + LLM.
    """
    result = await musistash_ai.full_analysis(artist_name=artist_name)
    return result


# ── Individual Scoring Endpoints ───────────────────────────────────────

@router.post("/growth-projection")
async def growth_projection(req: GrowthProjectionRequest):
    """Growth projection for an artist over 12 months."""
    spotify_data = None
    if spotify_client.is_configured():
        spotify_data = await spotify_client.search_artist(req.artist_name)

    metrics = musistash_ai._extract_artist_metrics(spotify_data)
    stage = musistash_ai._infer_career_stage(metrics)
    history = await musistash_ai._get_artist_history(req.artist_name)
    benchmarks = await musistash_ai._get_genre_benchmarks(
        metrics.get("genre_primary", "pop")
    )

    momentum = musistash_ai._score_streaming_momentum(metrics, history)
    market = musistash_ai._score_market_fit(metrics, benchmarks)
    growth = musistash_ai._project_growth(metrics, momentum, market, stage)

    return {
        "artist": req.artist_name,
        "stage": stage,
        "growth_projection": growth,
    }


@router.post("/roi-estimate")
async def roi_estimate(req: ROIEstimateRequest):
    """ROI estimation for a potential investment in an artist."""
    result = await musistash_ai.full_analysis(artist_name=req.artist_name)

    if req.investment_amount and result.get("roi_estimate"):
        roi = result["roi_estimate"]
        roi["custom_investment"] = req.investment_amount
        roi["custom_roi_1yr"] = round(
            ((roi["estimated_annual_revenue"] - req.investment_amount)
             / max(req.investment_amount, 1)) * 100, 1
        )

    return {
        "artist": req.artist_name,
        "roi_estimate": result.get("roi_estimate"),
        "risk_assessment": result.get("risk_assessment"),
        "scores": result.get("scores"),
    }


@router.post("/career-strategy")
async def career_strategy(req: CareerStrategyRequest):
    """AI-generated career strategy for an artist."""
    result = await musistash_ai.full_analysis(artist_name=req.artist_name)

    return {
        "artist": req.artist_name,
        "stage": result.get("artist", {}).get("stage"),
        "career_strategy": result.get("career_strategy"),
        "growth_projection": result.get("growth_projection"),
        "scores": result.get("scores"),
    }


# ── Market Data ────────────────────────────────────────────────────────

@router.get("/market-benchmarks/{genre}")
async def market_benchmarks(genre: str):
    """Get market benchmarks for a genre."""
    benchmarks = await musistash_ai._get_genre_benchmarks(genre)
    if not benchmarks:
        return {
            "genre": genre,
            "benchmarks": [],
            "message": "No benchmarks yet — run data collection to build them",
        }
    return {"genre": genre, "benchmarks": benchmarks}


@router.get("/investor-matches/{artist_name}")
async def investor_matches(artist_name: str):
    """Get investor matches for an artist based on their profile."""
    result = await musistash_ai.full_analysis(artist_name=artist_name)

    return {
        "artist": artist_name,
        "stage": result.get("artist", {}).get("stage"),
        "commercial_score": result.get("scores", {}).get("commercial_potential"),
        "roi_estimate": result.get("roi_estimate"),
        "risk_assessment": result.get("risk_assessment"),
        "investors": result.get("audio_analysis", {}).get("investors", [])
            if result.get("audio_analysis") else [],
    }


# ── Training / Data Collection ─────────────────────────────────────────

@router.post("/training/collect")
async def trigger_collection(background_tasks: BackgroundTasks):
    """Trigger a full data collection run in the background."""
    background_tasks.add_task(data_collector.run_full_collection)
    return {"status": "collection_started", "message": "Data collection running in background"}


@router.get("/training/stats")
async def training_stats():
    """Get knowledge DB statistics."""
    return await data_collector.get_training_stats()


@router.post("/training/collect-sync")
async def trigger_collection_sync():
    """Run data collection synchronously (for testing)."""
    return await data_collector.run_full_collection()


# ── Track Analysis (RapidAPI) ──────────────────────────────────────────

@router.get("/track-analysis")
async def track_analysis(song: str = Query(...), artist: str = Query(...)):
    """Get external track analysis from RapidAPI by song name + artist."""
    if not track_analysis_client.is_configured():
        raise HTTPException(status_code=503, detail="Track analysis API not configured")
    result = await track_analysis_client.analyze_track(song, artist)
    if not result:
        raise HTTPException(status_code=404, detail="Track analysis not found")
    return result
