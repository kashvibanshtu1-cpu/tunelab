"""
Dashboard stats router.

GET /dashboard/stats  — aggregate stats for the current user
"""
from datetime import datetime, timedelta, timezone
from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.song import Song
from app.models.favorite import Favorite
from app.schemas.dashboard import DashboardStats

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    songs = (
        db.query(Song)
        .filter(Song.user_id == current_user.id)
        .all()
    )

    total_songs    = len(songs)
    complete_songs = sum(1 for s in songs if s.status == "complete")

    total_favorites = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id)
        .count()
    )

    # Top genre across all songs
    genre_counts = Counter(s.genre for s in songs if s.genre)
    top_genre = genre_counts.most_common(1)[0][0] if genre_counts else None

    # Songs created in the last 7 days
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    songs_this_week = sum(
        1 for s in songs
        if s.created_at and s.created_at.replace(tzinfo=timezone.utc) >= week_ago
    )

    return DashboardStats(
        total_songs=total_songs,
        complete_songs=complete_songs,
        total_favorites=total_favorites,
        top_genre=top_genre,
        songs_this_week=songs_this_week,
    )
