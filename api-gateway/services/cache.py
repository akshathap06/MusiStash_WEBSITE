import json
import hashlib
import os
from typing import Any, Optional

import redis.asyncio as redis

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

_pool: Optional[redis.Redis] = None


class TTL:
    ANALYSIS = 60 * 60 * 24        # 24 hours
    MUSICBRAINZ = 60 * 60 * 24 * 7 # 7 days
    SIMILARITY = 60 * 60            # 1 hour
    MARKET_FIT = 60 * 60 * 6        # 6 hours
    LLM = 60 * 60 * 24              # 24 hours


async def get_redis() -> redis.Redis:
    global _pool
    if _pool is None:
        _pool = redis.from_url(REDIS_URL, decode_responses=True)
    return _pool


def _hash_key(data: str) -> str:
    return hashlib.sha256(data.encode()).hexdigest()[:16]


async def cache_get(prefix: str, key: str) -> Optional[dict]:
    try:
        r = await get_redis()
        raw = await r.get(f"{prefix}:{key}")
        if raw is None:
            return None
        return json.loads(raw)
    except Exception:
        return None


async def cache_set(prefix: str, key: str, value: Any, ttl: int = TTL.ANALYSIS) -> None:
    try:
        r = await get_redis()
        await r.set(f"{prefix}:{key}", json.dumps(value, default=str), ex=ttl)
    except Exception:
        pass


async def cache_delete(prefix: str, key: str) -> None:
    try:
        r = await get_redis()
        await r.delete(f"{prefix}:{key}")
    except Exception:
        pass


async def cache_clear(prefix: str) -> int:
    """Delete all keys matching a prefix. Returns count deleted."""
    try:
        r = await get_redis()
        cursor = "0"
        deleted = 0
        while cursor:
            cursor, keys = await r.scan(cursor=cursor, match=f"{prefix}:*", count=100)
            if keys:
                await r.delete(*keys)
                deleted += len(keys)
            if cursor == 0:
                break
        return deleted
    except Exception:
        return 0


async def get_analysis_cache(audio_hash: str) -> Optional[dict]:
    return await cache_get("analysis", audio_hash)


async def set_analysis_cache(audio_hash: str, result: dict) -> None:
    await cache_set("analysis", audio_hash, result, TTL.ANALYSIS)


async def get_mb_cache(artist_name: str) -> Optional[dict]:
    key = _hash_key(artist_name.lower().strip())
    return await cache_get("mb", key)


async def set_mb_cache(artist_name: str, data: dict) -> None:
    key = _hash_key(artist_name.lower().strip())
    await cache_set("mb", key, data, TTL.MUSICBRAINZ)


async def get_llm_cache(prompt: str) -> Optional[str]:
    key = _hash_key(prompt)
    result = await cache_get("llm", key)
    if result and isinstance(result, dict):
        return result.get("text")
    return None


async def set_llm_cache(prompt: str, response_text: str) -> None:
    key = _hash_key(prompt)
    await cache_set("llm", key, {"text": response_text}, TTL.LLM)


async def close():
    global _pool
    if _pool:
        await _pool.close()
        _pool = None
