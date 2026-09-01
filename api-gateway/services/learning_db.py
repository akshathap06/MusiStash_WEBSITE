"""PostgreSQL + pgvector learning database service.

Stores every analysis, enables feedback collection, and provides
historical pattern matching for score adjustment.
"""

import uuid
from typing import Optional
from datetime import datetime

from sqlalchemy import text, select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.database import (
    async_session, Analysis, Track, ArtistProfile, Feedback, CatalogEmbedding
)


def _new_id() -> str:
    return str(uuid.uuid4())


async def store_analysis(
    audio_hash: str,
    feature_vector: list[float],
    analysis_result: dict,
    artist_profile_id: Optional[str] = None,
) -> str:
    """Persist a full analysis result and return its ID."""
    analysis_id = _new_id()

    async with async_session() as session:
        analysis = Analysis(
            id=analysis_id,
            audio_hash=audio_hash,
            feature_vector=feature_vector,
            sound_dna_json=analysis_result.get("sound_dna"),
            market_fit_score=analysis_result.get("market_fit", {}).get("total"),
            market_fit_json=analysis_result.get("market_fit"),
            venues_json=analysis_result.get("venues"),
            investors_json=analysis_result.get("investors"),
            next_moves=analysis_result.get("next_moves"),
            bpm=analysis_result.get("audio_meta", {}).get("bpm"),
            loudness_lufs=analysis_result.get("audio_meta", {}).get("loudness_lufs"),
            onset_rate=analysis_result.get("audio_meta", {}).get("onset_rate"),
            artist_profile_id=artist_profile_id,
        )
        session.add(analysis)
        await session.commit()

    return analysis_id


async def store_track(
    audio_hash: str,
    filename: str,
    duration_sec: Optional[float] = None,
    fmt: Optional[str] = None,
    file_size: Optional[int] = None,
    analysis_id: Optional[str] = None,
) -> str:
    """Persist track metadata."""
    track_id = _new_id()

    async with async_session() as session:
        track = Track(
            id=track_id,
            audio_hash=audio_hash,
            filename=filename,
            duration_sec=duration_sec,
            format=fmt,
            file_size_bytes=file_size,
            analysis_id=analysis_id,
        )
        session.add(track)
        await session.commit()

    return track_id


async def get_analysis_by_hash(audio_hash: str) -> Optional[dict]:
    """Retrieve the most recent analysis for a given audio hash."""
    async with async_session() as session:
        result = await session.execute(
            select(Analysis)
            .where(Analysis.audio_hash == audio_hash)
            .order_by(Analysis.created_at.desc())
            .limit(1)
        )
        row = result.scalar_one_or_none()
        if row is None:
            return None

        return {
            "id": row.id,
            "audio_hash": row.audio_hash,
            "sound_dna": row.sound_dna_json,
            "market_fit": row.market_fit_json,
            "market_fit_score": row.market_fit_score,
            "venues": row.venues_json,
            "investors": row.investors_json,
            "next_moves": row.next_moves,
            "bpm": row.bpm,
            "loudness_lufs": row.loudness_lufs,
            "onset_rate": row.onset_rate,
            "created_at": str(row.created_at),
        }


async def find_similar_analyses(
    feature_vector: list[float],
    k: int = 10,
) -> list[dict]:
    """Find k most similar past analyses using pgvector cosine distance."""
    vec_str = "[" + ",".join(str(v) for v in feature_vector) + "]"

    async with async_session() as session:
        result = await session.execute(
            text("""
                SELECT id, market_fit_score, sound_dna_json,
                       (feature_vector <=> :vec::vector) AS distance
                FROM analyses
                WHERE feature_vector IS NOT NULL
                ORDER BY feature_vector <=> :vec::vector
                LIMIT :k
            """),
            {"vec": vec_str, "k": k}
        )
        rows = result.fetchall()

        return [
            {
                "analysis_id": row[0],
                "market_fit_score": row[1],
                "sound_dna": row[2],
                "distance": row[3],
                "similarity": 1.0 - row[3],
            }
            for row in rows
        ]


async def submit_feedback(
    analysis_id: str,
    outcome_type: str,
    outcome_value: Optional[float] = None,
    notes: Optional[str] = None,
) -> str:
    """Record feedback on a past analysis."""
    feedback_id = _new_id()

    async with async_session() as session:
        fb = Feedback(
            id=feedback_id,
            analysis_id=analysis_id,
            outcome_type=outcome_type,
            outcome_value=outcome_value,
            notes=notes,
        )
        session.add(fb)
        await session.commit()

    return feedback_id


async def get_or_create_artist_profile(
    name: str,
    mbid: Optional[str] = None,
    genres: Optional[list[str]] = None,
    location: Optional[str] = None,
    bio: Optional[str] = None,
    musicbrainz_json: Optional[dict] = None,
) -> str:
    """Upsert an artist profile and return its ID."""
    async with async_session() as session:
        # Try to find by MBID first, then by name
        if mbid:
            result = await session.execute(
                select(ArtistProfile).where(ArtistProfile.mbid == mbid).limit(1)
            )
            existing = result.scalar_one_or_none()
        else:
            result = await session.execute(
                select(ArtistProfile)
                .where(func.lower(ArtistProfile.name) == name.lower())
                .limit(1)
            )
            existing = result.scalar_one_or_none()

        if existing:
            if genres:
                existing.genres = genres
            if location:
                existing.location = location
            if bio:
                existing.bio = bio
            if musicbrainz_json:
                existing.musicbrainz_json = musicbrainz_json
            await session.commit()
            return existing.id

        profile_id = _new_id()
        profile = ArtistProfile(
            id=profile_id,
            mbid=mbid,
            name=name,
            genres=genres or [],
            location=location,
            bio=bio,
            musicbrainz_json=musicbrainz_json,
        )
        session.add(profile)
        await session.commit()
        return profile_id


async def add_to_catalog(
    track_name: str,
    artist_name: str,
    feature_vector: list[float],
    genres: Optional[list[str]] = None,
    market_fit_score: Optional[float] = None,
) -> str:
    """Add a successful track to the comparison catalog."""
    entry_id = _new_id()

    async with async_session() as session:
        entry = CatalogEmbedding(
            id=entry_id,
            track_name=track_name,
            artist_name=artist_name,
            genres=genres or [],
            feature_vector=feature_vector,
            market_fit_score=market_fit_score,
        )
        session.add(entry)
        await session.commit()

    return entry_id


async def get_learning_stats() -> dict:
    """Aggregate statistics for the learning system."""
    async with async_session() as session:
        total_analyses = await session.scalar(
            select(func.count(Analysis.id))
        )
        total_feedback = await session.scalar(
            select(func.count(Feedback.id))
        )
        avg_market_fit = await session.scalar(
            select(func.avg(Analysis.market_fit_score))
        )
        total_catalog = await session.scalar(
            select(func.count(CatalogEmbedding.id))
        )

        # Feedback accuracy (how many have outcome_value)
        positive_feedback = await session.scalar(
            select(func.count(Feedback.id))
            .where(Feedback.outcome_value > 0.5)
        )

    return {
        "total_analyses": total_analyses or 0,
        "total_feedback": total_feedback or 0,
        "total_catalog_entries": total_catalog or 0,
        "avg_market_fit_score": round(avg_market_fit, 2) if avg_market_fit else 0.0,
        "positive_feedback_count": positive_feedback or 0,
        "feedback_rate": (
            round((total_feedback or 0) / max(total_analyses or 1, 1) * 100, 1)
        ),
    }
