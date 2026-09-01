"""RapidAPI Track Analysis client — external song analysis by name + artist."""

import os
from typing import Optional
from urllib.parse import quote

import httpx
from services.cache import cache_get, cache_set, TTL

RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY", "")
RAPIDAPI_HOST = os.getenv("RAPIDAPI_TRACK_HOST", "track-analysis.p.rapidapi.com")
TIMEOUT = 30.0


def is_configured() -> bool:
    return bool(RAPIDAPI_KEY)


async def analyze_track(song: str, artist: str) -> Optional[dict]:
    """Get external track analysis from RapidAPI."""
    cache_key = f"track_{artist.lower()}_{song.lower()}"
    cached = await cache_get("rapidapi", cache_key)
    if cached:
        return cached

    if not RAPIDAPI_KEY:
        return None

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.get(
                f"https://{RAPIDAPI_HOST}/pktx/analysis",
                params={"song": song, "artist": artist},
                headers={
                    "x-rapidapi-key": RAPIDAPI_KEY,
                    "x-rapidapi-host": RAPIDAPI_HOST,
                },
            )
            resp.raise_for_status()
            data = resp.json()

        await cache_set("rapidapi", cache_key, data, TTL.ANALYSIS)
        return data

    except Exception:
        return None
