"""MusicBrainz free API for artist metadata (no API key needed, 1 req/sec rate limit)."""

import asyncio
from typing import Optional
import musicbrainzngs

from services.cache import get_mb_cache, set_mb_cache

musicbrainzngs.set_useragent("Musistash", "1.0", "https://musistash.com")

_last_request_time = 0.0


async def _rate_limit():
    """Enforce 1 request per second to respect MusicBrainz policy."""
    global _last_request_time
    import time
    now = time.time()
    elapsed = now - _last_request_time
    if elapsed < 1.0:
        await asyncio.sleep(1.0 - elapsed)
    _last_request_time = time.time()


async def search_artist(name: str) -> Optional[dict]:
    cached = await get_mb_cache(name)
    if cached:
        return cached

    await _rate_limit()

    try:
        result = await asyncio.to_thread(
            musicbrainzngs.search_artists, artist=name, limit=5
        )
    except Exception:
        return None

    artists = result.get("artist-list", [])
    if not artists:
        return None

    best = artists[0]
    artist_data = {
        "mbid": best.get("id"),
        "name": best.get("name", name),
        "sort_name": best.get("sort-name"),
        "country": best.get("country"),
        "type": best.get("type"),
        "disambiguation": best.get("disambiguation", ""),
        "genres": [t.get("name", "") for t in best.get("tag-list", [])],
        "score": best.get("ext:score"),
    }

    # Fetch additional data if we have an MBID
    if artist_data["mbid"]:
        detail = await get_artist_detail(artist_data["mbid"])
        if detail:
            artist_data.update(detail)

    await set_mb_cache(name, artist_data)
    return artist_data


async def get_artist_detail(mbid: str) -> Optional[dict]:
    await _rate_limit()

    try:
        result = await asyncio.to_thread(
            musicbrainzngs.get_artist_by_id,
            mbid,
            includes=["tags", "url-rels", "release-groups"]
        )
    except Exception:
        return None

    artist = result.get("artist", {})
    releases = artist.get("release-group-list", [])

    return {
        "life_span": artist.get("life-span", {}),
        "area": artist.get("area", {}).get("name"),
        "begin_area": artist.get("begin-area", {}).get("name"),
        "urls": [
            {"type": r.get("type"), "url": r.get("target")}
            for r in artist.get("url-relation-list", [])
        ],
        "release_groups": [
            {
                "title": rg.get("title"),
                "type": rg.get("type"),
                "first_release_date": rg.get("first-release-date"),
            }
            for rg in releases[:20]
        ],
        "total_releases": len(releases),
    }


async def search_recordings(artist_name: str, limit: int = 10) -> list[dict]:
    await _rate_limit()

    try:
        result = await asyncio.to_thread(
            musicbrainzngs.search_recordings,
            artist=artist_name,
            limit=limit
        )
    except Exception:
        return []

    recordings = result.get("recording-list", [])
    return [
        {
            "id": r.get("id"),
            "title": r.get("title"),
            "length_ms": r.get("length"),
            "artist": r.get("artist-credit", [{}])[0].get("artist", {}).get("name")
            if r.get("artist-credit") else None,
        }
        for r in recordings
    ]
