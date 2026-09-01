"""Google Gemini API client — used as fallback when Ollama is unavailable."""

import os
import json
from typing import Optional

import httpx
from services.cache import get_llm_cache, set_llm_cache

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta"
TIMEOUT = 60.0


def is_configured() -> bool:
    return bool(GEMINI_API_KEY)


async def generate(
    prompt: str,
    system: Optional[str] = None,
    temperature: float = 0.7,
    max_tokens: int = 2048,
    use_cache: bool = True,
) -> str:
    if not GEMINI_API_KEY:
        return "[Gemini not configured]"

    if use_cache:
        cached = await get_llm_cache(f"gemini:{prompt}")
        if cached:
            return cached

    contents = []
    if system:
        contents.append({"role": "user", "parts": [{"text": f"System: {system}"}]})
        contents.append({"role": "model", "parts": [{"text": "Understood."}]})
    contents.append({"role": "user", "parts": [{"text": prompt}]})

    payload = {
        "contents": contents,
        "generationConfig": {
            "temperature": temperature,
            "maxOutputTokens": max_tokens,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            resp = await client.post(
                f"{GEMINI_URL}/models/{GEMINI_MODEL}:generateContent",
                params={"key": GEMINI_API_KEY},
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()

        candidates = data.get("candidates", [])
        if not candidates:
            return "[Gemini returned no content]"

        text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")

        if use_cache and text:
            await set_llm_cache(f"gemini:{prompt}", text)

        return text

    except Exception as e:
        return f"[Gemini error: {e}]"


async def analyze_track_insights(analysis_data: dict) -> dict:
    """Generate rich track analysis insights via Gemini."""
    prompt = (
        "You are a music industry AI analyst. Given this audio analysis data, "
        "provide detailed insights in JSON format with these keys: "
        "track_summary, technical_notes, artistic_notes, recommendations, "
        "similar_artists (list of 5), market_positioning.\n\n"
        f"Analysis data:\n{json.dumps(analysis_data, indent=2, default=str)}"
    )

    text = await generate(prompt, temperature=0.5, max_tokens=3000)
    try:
        start = text.find("{")
        end = text.rfind("}") + 1
        if start >= 0 and end > start:
            return json.loads(text[start:end])
    except (json.JSONDecodeError, ValueError):
        pass

    return {
        "track_summary": text,
        "technical_notes": "",
        "artistic_notes": "",
        "recommendations": [],
        "similar_artists": [],
        "market_positioning": "",
    }
