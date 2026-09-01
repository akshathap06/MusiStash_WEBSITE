"""HTTP client for the C++ Artist Intel Engine at /v1/analyze."""

import os
from typing import Optional

import httpx

AIE_ENGINE_URL = os.getenv("AIE_ENGINE_URL", "http://localhost:8090")
TIMEOUT = 60.0


async def health_check() -> bool:
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(f"{AIE_ENGINE_URL}/health", timeout=5.0)
            return resp.status_code == 200
    except Exception:
        return False


async def analyze_audio(
    audio_bytes: bytes,
    filename: str,
    city: Optional[str] = None,
    goal: Optional[str] = None,
    tags: Optional[list[str]] = None,
    lat: Optional[float] = None,
    lon: Optional[float] = None,
) -> dict:
    """Send audio to the C++ engine and return the full analysis JSON."""
    profile = {}
    if city:
        profile["city"] = city
    if goal:
        profile["goal"] = goal
    if tags:
        profile["tags"] = tags
    if lat is not None and lon is not None:
        profile["lat"] = lat
        profile["lon"] = lon

    files = {"audio": (filename, audio_bytes)}
    data = {}
    if profile:
        import json
        data["profile"] = json.dumps(profile)

    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        resp = await client.post(
            f"{AIE_ENGINE_URL}/v1/analyze",
            files=files,
            data=data,
        )
        resp.raise_for_status()
        return resp.json()
