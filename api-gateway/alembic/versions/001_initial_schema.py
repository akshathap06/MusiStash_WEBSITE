"""Initial schema with pgvector

Revision ID: 001
Revises: None
Create Date: 2026-03-03
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.create_table(
        "artist_profiles",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("mbid", sa.String(36), nullable=True, index=True),
        sa.Column("name", sa.String(512), nullable=False),
        sa.Column("genres", sa.JSON(), server_default="[]"),
        sa.Column("location", sa.String(256), nullable=True),
        sa.Column("bio", sa.Text(), nullable=True),
        sa.Column("musicbrainz_json", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "analyses",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("audio_hash", sa.String(64), nullable=False, index=True),
        sa.Column("feature_vector", sa.Text()),  # pgvector column added via raw SQL
        sa.Column("sound_dna_json", sa.JSON()),
        sa.Column("market_fit_score", sa.Float()),
        sa.Column("market_fit_json", sa.JSON()),
        sa.Column("venues_json", sa.JSON()),
        sa.Column("investors_json", sa.JSON()),
        sa.Column("next_moves", sa.JSON()),
        sa.Column("bpm", sa.Float()),
        sa.Column("loudness_lufs", sa.Float()),
        sa.Column("onset_rate", sa.Float()),
        sa.Column("artist_profile_id", sa.String(),
                  sa.ForeignKey("artist_profiles.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    # Replace text column with actual vector type
    op.execute("ALTER TABLE analyses DROP COLUMN feature_vector")
    op.execute("ALTER TABLE analyses ADD COLUMN feature_vector vector(40)")

    op.create_table(
        "tracks",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("audio_hash", sa.String(64), nullable=False, index=True),
        sa.Column("filename", sa.String(512)),
        sa.Column("duration_sec", sa.Float()),
        sa.Column("format", sa.String(16)),
        sa.Column("file_size_bytes", sa.Integer()),
        sa.Column("analysis_id", sa.String(),
                  sa.ForeignKey("analyses.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "feedback",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("analysis_id", sa.String(),
                  sa.ForeignKey("analyses.id"), nullable=False, index=True),
        sa.Column("outcome_type", sa.String(64), nullable=False),
        sa.Column("outcome_value", sa.Float(), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "catalog_embeddings",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("track_name", sa.String(512), nullable=False),
        sa.Column("artist_name", sa.String(512), nullable=False),
        sa.Column("genres", sa.JSON(), server_default="[]"),
        sa.Column("feature_vector", sa.Text()),
        sa.Column("market_fit_score", sa.Float(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.execute("ALTER TABLE catalog_embeddings DROP COLUMN feature_vector")
    op.execute("ALTER TABLE catalog_embeddings ADD COLUMN feature_vector vector(40)")

    # Similarity search indexes (ivfflat requires >=100 rows to be useful,
    # falls back to exact scan on fewer rows)
    op.execute("""
        CREATE INDEX ix_analyses_feature_vector
        ON analyses USING ivfflat (feature_vector vector_cosine_ops)
        WITH (lists = 100)
    """)
    op.execute("""
        CREATE INDEX ix_catalog_feature_vector
        ON catalog_embeddings USING ivfflat (feature_vector vector_cosine_ops)
        WITH (lists = 50)
    """)

    # Materialized view for genre-to-success correlations
    op.execute("""
        CREATE MATERIALIZED VIEW IF NOT EXISTS market_outcomes AS
        SELECT
            a.id AS analysis_id,
            a.market_fit_score,
            a.bpm,
            a.loudness_lufs,
            a.sound_dna_json->>'lane' AS lane,
            f.outcome_type,
            f.outcome_value,
            a.created_at AS analysis_date,
            f.created_at AS feedback_date
        FROM analyses a
        JOIN feedback f ON f.analysis_id = a.id
    """)

    # SQL function for finding similar analyses by feature vector
    op.execute("""
        CREATE OR REPLACE FUNCTION find_similar_analyses(
            query_vector vector(40),
            k integer DEFAULT 10
        )
        RETURNS TABLE(
            analysis_id text,
            market_fit_score double precision,
            sound_dna_json json,
            distance double precision
        ) AS $$
        BEGIN
            RETURN QUERY
            SELECT
                a.id,
                a.market_fit_score::double precision,
                a.sound_dna_json::json,
                (a.feature_vector <=> query_vector)::double precision AS distance
            FROM analyses a
            WHERE a.feature_vector IS NOT NULL
            ORDER BY a.feature_vector <=> query_vector
            LIMIT k;
        END;
        $$ LANGUAGE plpgsql;
    """)


def downgrade() -> None:
    op.execute("DROP FUNCTION IF EXISTS find_similar_analyses")
    op.execute("DROP MATERIALIZED VIEW IF EXISTS market_outcomes")
    op.drop_table("catalog_embeddings")
    op.drop_table("feedback")
    op.drop_table("tracks")
    op.drop_table("analyses")
    op.drop_table("artist_profiles")
