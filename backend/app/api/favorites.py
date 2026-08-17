"""
Favorites router.

POST /songs/{id}/favorite  — toggle favorite on/off, returns current state
GET  /favorites            — list all of the user's favorited songs
"""
import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.song import Song
from app.models.favorite import Favorite
from app.schemas.dashboard import FavoriteToggleOut
from app.schemas.song import SongOut

router = APIRouter(tags=["favorites"])


@router.post("/songs/{song_id}/favorite", response_model=FavoriteToggleOut)
def toggle_favorite(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Toggle favorite status. Returns whether the song is now favorited."""
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")

    existing = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.song_id == song_id)
        .first()
    )

    if existing:
        db.delete(existing)
        db.commit()
        return FavoriteToggleOut(song_id=song_id, favorited=False)
    else:
        fav = Favorite(user_id=current_user.id, song_id=song_id)
        db.add(fav)
        db.commit()
        return FavoriteToggleOut(song_id=song_id, favorited=True)


@router.get("/favorites", response_model=list[SongOut])
def list_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return all songs the user has favorited, newest first."""
    favs = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id)
        .order_by(Favorite.created_at.desc())
        .all()
    )
    song_ids = [f.song_id for f in favs]
    if not song_ids:
        return []

    songs = db.query(Song).filter(Song.id.in_(song_ids)).all()
    # Preserve favorite order
    song_map = {s.id: s for s in songs}
    return [song_map[sid] for sid in song_ids if sid in song_map]
