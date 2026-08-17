"""add music generation fields to songs

Revision ID: 0002_music_fields
Revises: 0001_initial
Create Date: 2026-07-01

"""
from alembic import op
import sqlalchemy as sa

revision = "0002_music_fields"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("songs", sa.Column("tempo", sa.String(80), nullable=True))
    op.add_column("songs", sa.Column("instruments", sa.String(200), nullable=True))
    op.add_column("songs", sa.Column("vocal_type", sa.String(80), nullable=True))
    # Stores the Replicate prediction ID so we can poll / cancel it
    op.add_column("songs", sa.Column("replicate_prediction_id", sa.String(120), nullable=True))


def downgrade() -> None:
    op.drop_column("songs", "replicate_prediction_id")
    op.drop_column("songs", "vocal_type")
    op.drop_column("songs", "instruments")
    op.drop_column("songs", "tempo")
