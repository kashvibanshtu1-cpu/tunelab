"""add vocals_url to songs

Revision ID: 0003_vocals_url
Revises: 0002_music_fields
Create Date: 2026-07-02

"""
from alembic import op
import sqlalchemy as sa

revision = "0003_vocals_url"
down_revision = "0002_music_fields"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("songs", sa.Column("vocals_url", sa.String(500), nullable=True))


def downgrade() -> None:
    op.drop_column("songs", "vocals_url")
