"""YouTube Data API v3 client for MusiStash AI.

Provides two capabilities:
1. Fetch an artist's own YouTube videos (music videos, live performances, interviews)
2. Search for educational/strategy content relevant to career advice
"""

import os
import logging
from typing import Optional

import httpx

logger = logging.getLogger(__name__)

API_KEY = os.getenv("YOUTUBE_API_KEY", "")
BASE_URL = "https://www.googleapis.com/youtube/v3"
_http: Optional[httpx.AsyncClient] = None


def is_configured() -> bool:
    return bool(API_KEY)


def _client() -> httpx.AsyncClient:
    global _http
    if _http is None or _http.is_closed:
        _http = httpx.AsyncClient(timeout=12)
    return _http


async def search_artist_videos(
    artist_name: str, max_results: int = 6
) -> list[dict]:
    """Find an artist's official music videos and live performances."""
    if not is_configured():
        return []

    try:
        r = await _client().get(
            f"{BASE_URL}/search",
            params={
                "key": API_KEY,
                "q": f"{artist_name} official music video",
                "part": "snippet",
                "type": "video",
                "maxResults": max_results,
                "order": "relevance",
                "videoCategoryId": "10",  # Music category
            },
        )
        r.raise_for_status()
        data = r.json()

        videos = []
        for item in data.get("items", []):
            snippet = item.get("snippet", {})
            videos.append({
                "id": item["id"]["videoId"],
                "title": snippet.get("title", ""),
                "thumbnail": snippet.get("thumbnails", {}).get("high", {}).get("url")
                    or snippet.get("thumbnails", {}).get("medium", {}).get("url", ""),
                "channel": snippet.get("channelTitle", ""),
                "published": snippet.get("publishedAt", "")[:10],
                "url": f"https://www.youtube.com/watch?v={item['id']['videoId']}",
                "type": "artist",
            })
        return videos
    except Exception as e:
        logger.warning("YouTube artist search failed: %s", e)
        return []


async def search_strategy_videos(
    queries: list[str], max_per_query: int = 2
) -> list[dict]:
    """Find educational content relevant to career strategy recommendations.

    Each query targets a specific strategy action (e.g. 'how to grow on TikTok
    as a musician', 'independent album release strategy').
    """
    if not is_configured():
        return []

    videos = []
    seen_ids = set()

    for query in queries[:5]:  # Cap at 5 queries to stay within quota
        try:
            r = await _client().get(
                f"{BASE_URL}/search",
                params={
                    "key": API_KEY,
                    "q": f"{query} music artist",
                    "part": "snippet",
                    "type": "video",
                    "maxResults": max_per_query,
                    "order": "relevance",
                    "relevanceLanguage": "en",
                },
            )
            r.raise_for_status()
            data = r.json()

            for item in data.get("items", []):
                vid_id = item["id"]["videoId"]
                if vid_id in seen_ids:
                    continue
                seen_ids.add(vid_id)
                snippet = item.get("snippet", {})
                videos.append({
                    "id": vid_id,
                    "title": snippet.get("title", ""),
                    "thumbnail": snippet.get("thumbnails", {}).get("high", {}).get("url")
                        or snippet.get("thumbnails", {}).get("medium", {}).get("url", ""),
                    "channel": snippet.get("channelTitle", ""),
                    "published": snippet.get("publishedAt", "")[:10],
                    "url": f"https://www.youtube.com/watch?v={vid_id}",
                    "type": "strategy",
                    "query": query,
                })
        except Exception as e:
            logger.warning("YouTube strategy search failed for '%s': %s", query, e)
            continue

    return videos


async def get_channel_stats(channel_name: str) -> Optional[dict]:
    """Look up a YouTube channel's subscriber count and video count."""
    if not is_configured():
        return None

    try:
        search_r = await _client().get(
            f"{BASE_URL}/search",
            params={
                "key": API_KEY,
                "q": channel_name,
                "part": "snippet",
                "type": "channel",
                "maxResults": 1,
            },
        )
        search_r.raise_for_status()
        items = search_r.json().get("items", [])
        if not items:
            return None

        channel_id = items[0]["id"]["channelId"]
        stats_r = await _client().get(
            f"{BASE_URL}/channels",
            params={
                "key": API_KEY,
                "id": channel_id,
                "part": "statistics,snippet",
            },
        )
        stats_r.raise_for_status()
        channels = stats_r.json().get("items", [])
        if not channels:
            return None

        stats = channels[0].get("statistics", {})
        snippet = channels[0].get("snippet", {})
        return {
            "channel_id": channel_id,
            "title": snippet.get("title", ""),
            "subscribers": int(stats.get("subscriberCount", 0)),
            "video_count": int(stats.get("videoCount", 0)),
            "view_count": int(stats.get("viewCount", 0)),
            "thumbnail": snippet.get("thumbnails", {}).get("medium", {}).get("url", ""),
        }
    except Exception as e:
        logger.warning("YouTube channel stats failed: %s", e)
        return None
