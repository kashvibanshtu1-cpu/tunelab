"""add mixed_url to songs

Revision ID: 0004_mixed_url
Revises: 0003_vocals_url
Create Date: 2026-07-04

"""
from alembic import op
import sqlalchemy as sa

revision = "0004_mixed_url"
down_revision = "0003_vocals_url"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("songs", sa.Column("mixed_url", sa.String(500), nullable=True))


def downgrade() -> None:
    op.drop_column("songs", "mixed_url")
