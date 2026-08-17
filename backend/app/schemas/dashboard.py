import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class FavoriteOut(BaseModel):
    id: uuid.UUID
    song_id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True


class FavoriteToggleOut(BaseModel):
    song_id: uuid.UUID
    favorited: bool   # True = just added, False = just removed


class DashboardStats(BaseModel):
    total_songs: int
    complete_songs: int
    total_favorites: int
    top_genre: Optional[str]
    songs_this_week: int
