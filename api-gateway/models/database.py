import os
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import (
    Column, String, Float, Integer, DateTime, Text, JSON,
    ForeignKey, Index, func
)
from datetime import datetime, timezone

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://musistash:musistash_dev@localhost:5432/musistash"
)

# Railway provides postgresql:// but asyncpg needs postgresql+asyncpg://
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)
elif DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+asyncpg://", 1)

engine = create_async_engine(DATABASE_URL, echo=False, pool_size=10, max_overflow=20)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


FEATURE_DIM = 40


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(String, primary_key=True)
    audio_hash = Column(String(64), nullable=False, index=True)
    feature_vector = Column(JSON)
    sound_dna_json = Column(JSON)
    market_fit_score = Column(Float)
    market_fit_json = Column(JSON)
    venues_json = Column(JSON)
    investors_json = Column(JSON)
    next_moves = Column(JSON)
    bpm = Column(Float)
    loudness_lufs = Column(Float)
    onset_rate = Column(Float)
    artist_profile_id = Column(String, ForeignKey("artist_profiles.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Track(Base):
    __tablename__ = "tracks"

    id = Column(String, primary_key=True)
    audio_hash = Column(String(64), nullable=False, index=True)
    filename = Column(String(512))
    duration_sec = Column(Float)
    format = Column(String(16))
    file_size_bytes = Column(Integer)
    analysis_id = Column(String, ForeignKey("analyses.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class ArtistProfile(Base):
    __tablename__ = "artist_profiles"

    id = Column(String, primary_key=True)
    mbid = Column(String(36), nullable=True, index=True)
    name = Column(String(512), nullable=False)
    genres = Column(JSON, default=list)
    location = Column(String(256), nullable=True)
    bio = Column(Text, nullable=True)
    musicbrainz_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(String, primary_key=True)
    analysis_id = Column(String, ForeignKey("analyses.id"), nullable=False, index=True)
    outcome_type = Column(String(64), nullable=False)
    outcome_value = Column(Float, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class CatalogEmbedding(Base):
    __tablename__ = "catalog_embeddings"

    id = Column(String, primary_key=True)
    track_name = Column(String(512), nullable=False)
    artist_name = Column(String(512), nullable=False)
    genres = Column(JSON, default=list)
    feature_vector = Column(JSON)
    market_fit_score = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
