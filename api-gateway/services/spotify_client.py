"""Spotify Web API client using spotipy with client credentials flow."""

import os
from typing import Optional

import httpx
from services.cache import cache_get, cache_set, TTL

SPOTIFY_CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID", "")
SPOTIFY_CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET", "")

_token: Optional[str] = None
_token_expires: float = 0


async def _get_token() -> str:
    global _token, _token_expires
    import time

    if _token and time.time() < _token_expires:
        return _token

    if not SPOTIFY_CLIENT_ID or not SPOTIFY_CLIENT_SECRET:
        raise RuntimeError("Spotify credentials not configured")

    import base64
    auth = base64.b64encode(
        f"{SPOTIFY_CLIENT_ID}:{SPOTIFY_CLIENT_SECRET}".encode()
    ).decode()

    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://accounts.spotify.com/api/token",
            headers={"Authorization": f"Basic {auth}"},
            data={"grant_type": "client_credentials"},
            timeout=10.0,
        )
        resp.raise_for_status()
        data = resp.json()

    _token = data["access_token"]
    _token_expires = time.time() + data.get("expires_in", 3600) - 60
    return _token


async def _api_get(path: str, params: Optional[dict] = None) -> dict:
    token = await _get_token()
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"https://api.spotify.com/v1{path}",
            headers={"Authorization": f"Bearer {token}"},
            params=params or {},
            timeout=10.0,
        )
        resp.raise_for_status()
        return resp.json()


def is_configured() -> bool:
    return bool(SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET)


async def search_artist(name: str) -> Optional[dict]:
    cache_key = f"spotify_search_{name.lower().strip()}"
    cached = await cache_get("spotify", cache_key)
    if cached:
        return cached

    try:
        data = await _api_get("/search", {"q": name, "type": "artist", "limit": 5})
    except Exception:
        return None

    artists = data.get("artists", {}).get("items", [])
    if not artists:
        return None

    result = _format_artist(artists[0])
    await cache_set("spotify", cache_key, result, TTL.MUSICBRAINZ)
    return result


async def get_artist(artist_id: str) -> Optional[dict]:
    cached = await cache_get("spotify", f"artist_{artist_id}")
    if cached:
        return cached

    try:
        data = await _api_get(f"/artists/{artist_id}")
    except Exception:
        return None

    result = _format_artist(data)
    await cache_set("spotify", f"artist_{artist_id}", result, TTL.MUSICBRAINZ)
    return result


async def get_top_tracks(artist_id: str, market: str = "US") -> list[dict]:
    try:
        data = await _api_get(f"/artists/{artist_id}/top-tracks", {"market": market})
    except Exception:
        return []

    return [
        {
            "id": t["id"],
            "name": t["name"],
            "album": t.get("album", {}).get("name"),
            "preview_url": t.get("preview_url"),
            "popularity": t.get("popularity"),
            "duration_ms": t.get("duration_ms"),
        }
        for t in data.get("tracks", [])
    ]


async def get_albums(artist_id: str, limit: int = 20) -> list[dict]:
    try:
        data = await _api_get(
            f"/artists/{artist_id}/albums",
            {"include_groups": "album,single", "limit": limit},
        )
    except Exception:
        return []

    return [
        {
            "id": a["id"],
            "name": a["name"],
            "type": a.get("album_type"),
            "release_date": a.get("release_date"),
            "total_tracks": a.get("total_tracks"),
            "images": a.get("images", []),
        }
        for a in data.get("items", [])
    ]


async def get_track(track_id: str) -> Optional[dict]:
    try:
        data = await _api_get(f"/tracks/{track_id}")
    except Exception:
        return None

    return {
        "id": data["id"],
        "name": data["name"],
        "artists": [{"id": a["id"], "name": a["name"]} for a in data.get("artists", [])],
        "album": data.get("album", {}).get("name"),
        "duration_ms": data.get("duration_ms"),
        "popularity": data.get("popularity"),
        "preview_url": data.get("preview_url"),
    }


def _format_artist(raw: dict) -> dict:
    images = raw.get("images", [])
    return {
        "id": raw.get("id"),
        "name": raw.get("name"),
        "genres": raw.get("genres", []),
        "popularity": raw.get("popularity"),
        "followers": raw.get("followers", {}).get("total"),
        "image_url": images[0]["url"] if images else None,
        "spotify_url": raw.get("external_urls", {}).get("spotify"),
    }
