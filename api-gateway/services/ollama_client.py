"""HTTP client for local Ollama LLM server."""

import os
from typing import Optional

import httpx

from services.cache import get_llm_cache, set_llm_cache

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "mistral:7b")
TIMEOUT = 120.0


async def is_available() -> bool:
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{OLLAMA_URL}/api/tags", timeout=5.0)
            return resp.status_code == 200
    except Exception:
        return False


async def pull_model(model: str = OLLAMA_MODEL) -> bool:
    """Pull a model into Ollama if not already present."""
    try:
        async with httpx.AsyncClient(timeout=300.0) as client:
            resp = await client.post(
                f"{OLLAMA_URL}/api/pull",
                json={"name": model, "stream": False},
            )
            return resp.status_code == 200
    except Exception:
        return False


async def generate(
    prompt: str,
    system: Optional[str] = None,
    temperature: float = 0.7,
    max_tokens: int = 2048,
    use_cache: bool = True,
) -> str:
    """Generate text from the local LLM."""
    if use_cache:
        cached = await get_llm_cache(prompt)
        if cached:
            return cached

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": temperature,
            "num_predict": max_tokens,
        },
    }
    if system:
        payload["system"] = system

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.post(f"{OLLAMA_URL}/api/generate", json=payload)
            resp.raise_for_status()
            result = resp.json()
            text = result.get("response", "")

            if use_cache and text:
                await set_llm_cache(prompt, text)

            return text
    except Exception:
        from services import gemini_client
        if gemini_client.is_configured():
            return await gemini_client.generate(
                prompt, system=system, temperature=temperature,
                max_tokens=max_tokens, use_cache=use_cache,
            )
        return "[LLM unavailable — neither Ollama nor Gemini configured]"


async def generate_artist_bio(
    artist_name: str,
    genres: list[str],
    market_fit_score: float,
    traits: list[str],
) -> str:
    system = (
        "You are a music industry analyst. Write concise, professional artist "
        "bios and analysis. Be specific about musical characteristics."
    )
    prompt = (
        f"Write a 2-paragraph artist bio and market analysis for {artist_name}.\n"
        f"Genres: {', '.join(genres) if genres else 'Unknown'}\n"
        f"Sound traits: {', '.join(traits)}\n"
        f"Market fit score: {market_fit_score:.1f}/100\n"
        f"Focus on their sonic identity and commercial positioning."
    )
    return await generate(prompt, system=system)


async def generate_insights(analysis_data: dict) -> str:
    system = (
        "You are a music industry AI analyst. Provide actionable insights "
        "based on audio analysis data. Be specific and data-driven."
    )
    sound_dna = analysis_data.get("sound_dna", {})
    market_fit = analysis_data.get("market_fit", {})
    prompt = (
        f"Analyze this track's commercial potential:\n"
        f"Sound traits: {sound_dna.get('traits', [])}\n"
        f"Differentiators: {sound_dna.get('differentiators', [])}\n"
        f"Lane: {sound_dna.get('lane', 'unassigned')}\n"
        f"Market fit: {market_fit.get('total', 0):.1f}/100\n"
        f"BPM: {analysis_data.get('audio_meta', {}).get('bpm', 'N/A')}\n"
        f"Provide 3-5 specific, actionable insights."
    )
    return await generate(prompt, system=system)


async def generate_email_draft(
    artist_name: str,
    recipient_type: str,
    context: dict,
) -> str:
    system = "You are writing professional music industry outreach emails. Be concise and compelling."
    prompt = (
        f"Draft a professional outreach email from {artist_name} to a {recipient_type}.\n"
        f"Context: {context}\n"
        f"Keep it under 200 words. Include a clear ask and value proposition."
    )
    return await generate(prompt, system=system, temperature=0.6)


async def generate_financial_plan(
    artist_name: str,
    market_fit_score: float,
    current_stage: str,
    genres: list[str],
) -> str:
    system = (
        "You are a music industry financial advisor. Create realistic, "
        "actionable financial plans for independent artists."
    )
    prompt = (
        f"Create a 12-month financial strategy for {artist_name}.\n"
        f"Current stage: {current_stage}\n"
        f"Genres: {', '.join(genres)}\n"
        f"Market fit score: {market_fit_score:.1f}/100\n"
        f"Include: revenue projections, investment priorities, "
        f"risk mitigation, and milestone targets."
    )
    return await generate(prompt, system=system, max_tokens=3000)
