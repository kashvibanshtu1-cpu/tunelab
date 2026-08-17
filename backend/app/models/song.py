import uuid
from datetime import datetime

from sqlalchemy import String, Text, Integer, DateTime, ForeignKey, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Song(Base):
    __tablename__ = "songs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE")
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    prompt: Mapped[str] = mapped_column(Text, nullable=False)
    lyrics: Mapped[str | None] = mapped_column(Text, nullable=True)
    genre: Mapped[str | None] = mapped_column(String(80), nullable=True)
    mood: Mapped[str | None] = mapped_column(String(80), nullable=True)
    language: Mapped[str | None] = mapped_column(String(40), nullable=True)
    duration: Mapped[int | None] = mapped_column(Integer, nullable=True)
    tempo: Mapped[str | None] = mapped_column(String(80), nullable=True)
    instruments: Mapped[str | None] = mapped_column(String(200), nullable=True)
    vocal_type: Mapped[str | None] = mapped_column(String(80), nullable=True)

    audio_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    vocals_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    mixed_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    cover_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    replicate_prediction_id: Mapped[str | None] = mapped_column(String(120), nullable=True)

    # artwork_status tracks cover generation independently of the audio pipeline
    artwork_status: Mapped[str | None] = mapped_column(String(40), default="pending")

    # Main audio pipeline status
    status: Mapped[str] = mapped_column(String(40), default="pending")

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    user = relationship("User", back_populates="songs")
    favorites = relationship("Favorite", back_populates="song", cascade="all, delete-orphan")
