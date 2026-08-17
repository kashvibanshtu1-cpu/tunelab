"""add artwork fields to songs

Revision ID: 0005_artwork
Revises: 0004_mixed_url
Create Date: 2026-07-04

"""
from alembic import op
import sqlalchemy as sa

revision = "0005_artwork"
down_revision = "0004_mixed_url"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # cover_url already existed from Phase 1 initial schema —
    # we just need an artwork_status column to track async generation
    op.add_column(
        "songs",
        sa.Column("artwork_status", sa.String(40), nullable=True, server_default="pending"),
    )


def downgrade() -> None:
    op.drop_column("songs", "artwork_status")
