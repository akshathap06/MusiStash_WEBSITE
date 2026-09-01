"""
Audio Analysis Factory
Routes audio analysis to the best available backend:
1. C++ engine (via api-gateway) — real DSP analysis
2. Full local analysis (librosa etc.) — if libraries installed
3. Simplified analysis — deterministic fallback
"""

import os
import httpx
from typing import Dict, Any, Optional


API_GATEWAY_URL = os.getenv("API_GATEWAY_URL", "http://localhost:8000")
AIE_ENGINE_URL = os.getenv("AIE_ENGINE_URL", "http://localhost:8090")


class AudioAnalysisFactory:

    @staticmethod
    def get_mode() -> str:
        mode = os.getenv("AUDIO_ANALYSIS_MODE", "auto")
        if mode == "auto":
            return AudioAnalysisFactory._detect_best_mode()
        return mode

    @staticmethod
    def _detect_best_mode() -> str:
        try:
            resp = httpx.get(f"{AIE_ENGINE_URL}/health", timeout=3.0)
            if resp.status_code == 200:
                return "engine"
        except Exception:
            pass

        try:
            import librosa  # noqa: F401
            return "full"
        except ImportError:
            pass

        return "simplified"

    @staticmethod
    def get_analyzer():
        mode = AudioAnalysisFactory.get_mode()
        print(f"Audio Analysis Factory: mode={mode}")

        if mode == "engine":
            return EngineProxyAnalyzer()

        if mode == "full":
            try:
                from full_audio_analysis import full_analyzer
                return full_analyzer
            except ImportError:
                pass

        from simplified_audio_analysis import simplified_analyzer
        return simplified_analyzer

    @staticmethod
    async def analyze_via_engine(file_path: str, filename: str, **kwargs) -> Dict[str, Any]:
        """Send audio directly to the C++ engine for real DSP analysis."""
        with open(file_path, "rb") as f:
            audio_bytes = f.read()

        async with httpx.AsyncClient(timeout=60.0) as client:
            files = {"audio": (filename, audio_bytes)}
            resp = await client.post(f"{AIE_ENGINE_URL}/v1/analyze", files=files)
            resp.raise_for_status()
            return resp.json()

    @staticmethod
    def get_analysis_capabilities() -> Dict[str, Any]:
        mode = AudioAnalysisFactory.get_mode()
        return {
            "mode": mode,
            "engine_url": AIE_ENGINE_URL if mode == "engine" else None,
            "analysis_quality": "full" if mode in ("engine", "full") else "simplified",
        }


class EngineProxyAnalyzer:
    """Proxies analysis to the C++ engine over HTTP."""

    def __init__(self):
        self.available_libraries = {"engine": True}

    async def analyze_audio_comprehensive(
        self, file_path: str, filename: str, artist_id: Optional[str] = None
    ) -> Dict[str, Any]:
        return await AudioAnalysisFactory.analyze_via_engine(file_path, filename)
