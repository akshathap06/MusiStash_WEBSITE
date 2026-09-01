"""Knowledge database models for MusiStash AI.

Stores artist intelligence snapshots, market benchmarks, success patterns,
curated training data, and investment outcomes — the foundation for
self-training AI that gets smarter over time.
"""

from sqlalchemy import (
    Column, String, Float, Integer, DateTime, Text, JSON, Boolean,
    Index, func, Date
)
from models.database import Base, FEATURE_DIM


class ArtistIntelligence(Base):
    """Point-in-time snapshots of artist metrics for trajectory analysis."""
    __tablename__ = "artist_intelligence"

    id = Column(String, primary_key=True)
    artist_name = Column(String(512), nullable=False, index=True)
    spotify_id = Column(String(64), nullable=True, index=True)
    snapshot_date = Column(Date, nullable=False, index=True)

    followers = Column(Integer)
    monthly_listeners = Column(Integer)
    popularity = Column(Integer)
    top_track_streams = Column(Integer)
    total_streams_est = Column(Integer)

    genre_primary = Column(String(128))
    genre_secondary = Column(String(128))
    genres_json = Column(JSON, default=list)

    social_ig = Column(Integer)
    social_tt = Column(Integer)
    social_yt = Column(Integer)

    growth_rate_30d = Column(Float)
    growth_rate_90d = Column(Float)

    market_region = Column(String(64))
    career_stage = Column(String(32))

    audio_feature_vector = Column(JSON)
    market_fit_score = Column(Float)

    raw_data_json = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("ix_artist_intel_name_date", "artist_name", "snapshot_date"),
        Index("ix_artist_intel_spotify", "spotify_id"),
    )


class MarketBenchmark(Base):
    """Industry benchmarks by genre and region for percentile scoring."""
    __tablename__ = "market_benchmarks"

    id = Column(String, primary_key=True)
    genre = Column(String(128), nullable=False, index=True)
    region = Column(String(64), default="global")
    metric_name = Column(String(128), nullable=False)

    metric_value = Column(Float)
    percentile_25 = Column(Float)
    percentile_50 = Column(Float)
    percentile_75 = Column(Float)
    percentile_90 = Column(Float)
    percentile_99 = Column(Float)

    sample_size = Column(Integer, default=0)
    calculated_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("ix_benchmark_genre_metric", "genre", "metric_name"),
    )


class SuccessPattern(Base):
    """Patterns extracted from artists who achieved breakout success."""
    __tablename__ = "success_patterns"

    id = Column(String, primary_key=True)
    pattern_name = Column(String(256), nullable=False)
    pattern_type = Column(String(64), nullable=False)

    audio_features_json = Column(JSON)
    market_conditions_json = Column(JSON)
    artist_profile_json = Column(JSON)

    success_metric = Column(String(128))
    success_value = Column(Float)
    confidence = Column(Float, default=0.0)
    sample_size = Column(Integer, default=0)

    feature_vector = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("ix_pattern_type", "pattern_type"),
    )


class TrainingData(Base):
    """Curated training examples collected by the data agent."""
    __tablename__ = "training_data"

    id = Column(String, primary_key=True)
    source = Column(String(64), nullable=False)
    source_url = Column(Text)
    data_type = Column(String(64), nullable=False, index=True)

    artist_name = Column(String(512))
    artist_spotify_id = Column(String(64))

    features_json = Column(JSON)
    outcome_json = Column(JSON)

    quality_score = Column(Float, default=0.0)
    validated = Column(Boolean, default=False)

    collected_at = Column(DateTime(timezone=True), server_default=func.now())
    collector_agent = Column(String(64), default="manual")

    __table_args__ = (
        Index("ix_training_type_quality", "data_type", "quality_score"),
    )


class DiscoveryQueue(Base):
    """Staging area for agent-discovered artists pending human review."""
    __tablename__ = "discovery_queue"

    id = Column(String, primary_key=True)
    artist_name = Column(String(512), nullable=False, index=True)
    spotify_id = Column(String(64), nullable=True, index=True)

    followers = Column(Integer)
    monthly_listeners = Column(Integer)
    popularity = Column(Integer)

    genre_primary = Column(String(128))
    genres_json = Column(JSON, default=list)
    career_stage = Column(String(32))

    image_url = Column(Text)
    spotify_url = Column(Text)

    discovery_source = Column(String(64))
    quality_score = Column(Float, default=0.0)

    status = Column(String(16), default="pending", index=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)

    raw_data_json = Column(JSON)
    discovered_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        Index("ix_discovery_queue_status", "status"),
        Index("ix_discovery_queue_spotify", "spotify_id"),
    )


class InvestmentOutcome(Base):
    """Track real investment outcomes for ROI model training."""
    __tablename__ = "investment_outcomes"

    id = Column(String, primary_key=True)
    investor_id = Column(String, nullable=True)
    artist_name = Column(String(512), nullable=False)
    artist_spotify_id = Column(String(64))

    investment_amount = Column(Float)
    investment_date = Column(Date)
    current_value = Column(Float)
    roi_percent = Column(Float)

    status = Column(String(32), default="active")
    exit_date = Column(Date)

    artist_stage_at_investment = Column(String(32))
    genre = Column(String(128))
    market_fit_at_investment = Column(Float)

    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
