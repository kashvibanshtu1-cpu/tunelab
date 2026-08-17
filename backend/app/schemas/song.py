import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class SongCreate(BaseModel):
    prompt: str = Field(min_length=10, max_length=1000)
    genre: Optional[str] = Field(None, max_length=80)
    mood: Optional[str] = Field(None, max_length=80)
    language: Optional[str] = Field(None, max_length=40)
    duration: Optional[int] = Field(None, ge=30, le=600)
    tempo: Optional[str] = Field(None, max_length=80)
    instruments: Optional[str] = Field(None, max_length=200)
    vocal_type: Optional[str] = Field(None, max_length=80)


class SongOut(BaseModel):
    id: uuid.UUID
    title: str
    prompt: str
    lyrics: Optional[str]
    genre: Optional[str]
    mood: Optional[str]
    language: Optional[str]
    duration: Optional[int]
    tempo: Optional[str]
    instruments: Optional[str]
    vocal_type: Optional[str]
    audio_url: Optional[str]
    vocals_url: Optional[str]
    mixed_url: Optional[str]
    cover_url: Optional[str]
    artwork_status: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class LyricsSection(BaseModel):
    label: str
    lines: list[str]


class LyricsOut(BaseModel):
    song_id: uuid.UUID
    title: str
    sections: list[LyricsSection]
    raw: str


class MusicOut(BaseModel):
    song_id: uuid.UUID
    status: str
    audio_url: Optional[str]
    replicate_prediction_id: Optional[str]


class VocalsOut(BaseModel):
    song_id: uuid.UUID
    status: str
    vocals_url: Optional[str]


class MixOut(BaseModel):
    song_id: uuid.UUID
    status: str
    mixed_url: Optional[str]


class ArtworkOut(BaseModel):
    song_id: uuid.UUID
    artwork_status: str
    cover_url: Optional[str]
