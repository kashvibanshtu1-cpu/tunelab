"""
Songs API router — all song generation endpoints.
"""
import uuid
import logging
import os
import asyncio

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import SessionLocal, get_db
from app.core.deps import get_current_user
from app.core.config import settings
from app.models.user import User
from app.models.song import Song
from app.schemas.song import SongCreate, SongOut, LyricsOut, MusicOut, VocalsOut, MixOut, ArtworkOut
from app.services.lyrics import generate_lyrics
from app.services.music import build_music_prompt, generate_music
from app.services.vocals import generate_vocals
from app.services.mixing import mix_song
from app.services.storage import upload_audio

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/songs", tags=["songs"])

VOCALS_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "uploads", "vocals")
)
MUSIC_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "uploads", "music")
)
MIXED_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "uploads", "mixed")
)


# ---------------------------------------------------------------------------
# Background: music generation
# ---------------------------------------------------------------------------

def _finish_music_generation(song_id: uuid.UUID, music_prompt: str) -> None:
    db: Session = SessionLocal()
    try:
        output_path = os.path.join(MUSIC_DIR, f"{song_id}.mp3")
        local_path = generate_music(music_prompt, output_path)
        audio_url = upload_audio(local_path, kind="music", song_id=str(song_id))

        song = db.get(Song, song_id)
        if song:
            song.audio_url = audio_url
            song.status = "music_complete"
            db.commit()
            logger.info("Music complete for song %s", song_id)
    except RuntimeError as exc:
        logger.error("Music generation failed for song %s: %s", song_id, exc)
        song = db.get(Song, song_id)
        if song:
            song.status = "failed"
            db.commit()
    finally:
        db.close()


# ---------------------------------------------------------------------------
# Background: vocal generation + upload
# ---------------------------------------------------------------------------

def _finish_vocal_generation(song_id: uuid.UUID) -> None:
    db: Session = SessionLocal()
    try:
        song = db.get(Song, song_id)
        if not song or not song.lyrics:
            return

        local_path = asyncio.run(generate_vocals(
            lyrics=song.lyrics,
            language=song.language,
            vocal_type=song.vocal_type,
            song_id=song_id,
            uploads_dir=VOCALS_DIR,
        ))

        # Upload to Cloudinary or keep as local URL
        vocals_url = upload_audio(local_path, kind="vocals", song_id=str(song_id))

        song.vocals_url = vocals_url
        song.status = "vocals_complete"
        db.commit()
        logger.info("Vocals complete for song %s", song_id)
    except RuntimeError as exc:
        logger.error("Vocal generation failed for song %s: %s", song_id, exc)
        song = db.get(Song, song_id)
        if song:
            song.status = "failed"
            db.commit()
    finally:
        db.close()


# ---------------------------------------------------------------------------
# Background: mixing
# ---------------------------------------------------------------------------

def _finish_mixing(song_id: uuid.UUID) -> None:
    db: Session = SessionLocal()
    try:
        song = db.get(Song, song_id)
        if not song:
            return

        # Resolve vocals local path (might be a localhost URL or Cloudinary URL)
        vocals_local: str | None = None
        local_vocals_file = os.path.join(VOCALS_DIR, f"{song_id}.mp3")
        if os.path.exists(local_vocals_file):
            vocals_local = local_vocals_file
        elif song.vocals_url and song.vocals_url.startswith("http"):
            # Vocals are on Cloudinary — download for mixing
            from app.services.storage import download_to_temp
            try:
                vocals_local = download_to_temp(song.vocals_url, suffix=".mp3")
            except RuntimeError:
                vocals_local = None

        mixed_path = mix_song(
            song_id=str(song_id),
            instrumental_url=song.audio_url,
            vocals_local_path=vocals_local,
            uploads_dir=MIXED_DIR,
        )

        mixed_url = upload_audio(mixed_path, kind="mixed", song_id=str(song_id))

        song.mixed_url = mixed_url
        song.status = "complete"
        db.commit()
        logger.info("Mixing complete for song %s", song_id)
    except RuntimeError as exc:
        logger.error("Mixing failed for song %s: %s", song_id, exc)
        song = db.get(Song, song_id)
        if song:
            song.status = "failed"
            db.commit()
    finally:
        db.close()


# ---------------------------------------------------------------------------
# POST /songs
# ---------------------------------------------------------------------------

@router.post("", response_model=SongOut, status_code=status.HTTP_201_CREATED)
def create_song(
    payload: SongCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = Song(
        user_id=current_user.id,
        title="Untitled",
        prompt=payload.prompt,
        genre=payload.genre,
        mood=payload.mood,
        language=payload.language,
        duration=payload.duration,
        tempo=payload.tempo,
        instruments=payload.instruments,
        vocal_type=payload.vocal_type,
        status="pending",
    )
    db.add(song)
    db.commit()
    db.refresh(song)
    return song


# ---------------------------------------------------------------------------
# POST /songs/{id}/generate-lyrics
# ---------------------------------------------------------------------------

@router.post("/{song_id}/generate-lyrics", response_model=LyricsOut)
def generate_song_lyrics(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")

    song.status = "generating_lyrics"
    db.commit()

    try:
        title, sections = generate_lyrics(
            prompt=song.prompt,
            genre=song.genre,
            mood=song.mood,
            language=song.language,
            tempo=song.tempo,
            instruments=song.instruments,
            vocal_type=song.vocal_type,
        )
    except RuntimeError as exc:
        song.status = "failed"
        db.commit()
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    raw_lyrics = "\n\n".join(
        f"[{s.label}]\n" + "\n".join(s.lines) for s in sections
    )
    song.title = title
    song.lyrics = raw_lyrics
    song.status = "lyrics_complete"
    db.commit()
    db.refresh(song)

    from app.schemas.song import LyricsSection as LS
    return LyricsOut(
        song_id=song.id,
        title=title,
        sections=[LS(label=s.label, lines=s.lines) for s in sections],
        raw=raw_lyrics,
    )


# ---------------------------------------------------------------------------
# POST /songs/{id}/generate-music
# ---------------------------------------------------------------------------

@router.post(
    "/{song_id}/generate-music",
    response_model=MusicOut,
    status_code=status.HTTP_202_ACCEPTED,
)
def generate_song_music(
    song_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    if song.status not in ("lyrics_complete", "vocals_complete", "failed", "music_complete"):
        raise HTTPException(
            status_code=409,
            detail=f"Cannot start music generation from status '{song.status}'.",
        )

    music_prompt = build_music_prompt(
        song_prompt=song.prompt,
        genre=song.genre,
        mood=song.mood,
        tempo=song.tempo,
        instruments=song.instruments,
    )

    song.status = "generating_music"
    db.commit()

    background_tasks.add_task(_finish_music_generation, song.id, music_prompt)

    return MusicOut(
        song_id=song.id,
        status="generating_music",
        audio_url=None,
        replicate_prediction_id=None,
    )


# ---------------------------------------------------------------------------
# GET /songs/{id}/music-status
# ---------------------------------------------------------------------------

@router.get("/{song_id}/music-status", response_model=MusicOut)
def get_music_status(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    return MusicOut(
        song_id=song.id,
        status=song.status,
        audio_url=song.audio_url,
        replicate_prediction_id=song.replicate_prediction_id,
    )


# ---------------------------------------------------------------------------
# POST /songs/{id}/generate-vocals
# ---------------------------------------------------------------------------

@router.post(
    "/{song_id}/generate-vocals",
    response_model=VocalsOut,
    status_code=status.HTTP_202_ACCEPTED,
)
def generate_song_vocals(
    song_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    if not song.lyrics:
        raise HTTPException(status_code=409, detail="Generate lyrics before vocals.")
    if song.status in ("generating_lyrics", "generating_music", "generating_vocals"):
        raise HTTPException(
            status_code=409,
            detail=f"Cannot start vocals from status '{song.status}'.",
        )

    song.status = "generating_vocals"
    db.commit()

    background_tasks.add_task(_finish_vocal_generation, song.id)

    return VocalsOut(
        song_id=song.id,
        status="generating_vocals",
        vocals_url=None,
    )


# ---------------------------------------------------------------------------
# GET /songs/{id}/vocals-status
# ---------------------------------------------------------------------------

@router.get("/{song_id}/vocals-status", response_model=VocalsOut)
def get_vocals_status(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    return VocalsOut(
        song_id=song.id,
        status=song.status,
        vocals_url=song.vocals_url,
    )


# ---------------------------------------------------------------------------
# POST /songs/{id}/mix
# ---------------------------------------------------------------------------

@router.post(
    "/{song_id}/mix",
    response_model=MixOut,
    status_code=status.HTTP_202_ACCEPTED,
)
def mix_song_tracks(
    song_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")

    # Need at least one audio track to mix
    if not song.audio_url and not song.vocals_url:
        raise HTTPException(
            status_code=409,
            detail="Generate music or vocals before mixing.",
        )

    song.status = "mixing"
    db.commit()

    background_tasks.add_task(_finish_mixing, song.id)

    return MixOut(
        song_id=song.id,
        status="mixing",
        mixed_url=None,
    )


# ---------------------------------------------------------------------------
# GET /songs/{id}/mix-status
# ---------------------------------------------------------------------------

@router.get("/{song_id}/mix-status", response_model=MixOut)
def get_mix_status(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    return MixOut(
        song_id=song.id,
        status=song.status,
        mixed_url=song.mixed_url,
    )


# ---------------------------------------------------------------------------
# GET /songs
# ---------------------------------------------------------------------------

@router.get("", response_model=list[SongOut])
def list_songs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Song)
        .filter(Song.user_id == current_user.id)
        .order_by(Song.created_at.desc())
        .all()
    )


# ---------------------------------------------------------------------------
# GET /songs/{id}
# ---------------------------------------------------------------------------

@router.get("/{song_id}", response_model=SongOut)
def get_song(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    return song


# ---------------------------------------------------------------------------
# DELETE /songs/{id}
# ---------------------------------------------------------------------------

@router.delete("/{song_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_song(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    db.delete(song)
    db.commit()


# ---------------------------------------------------------------------------
# Background: artwork generation
# ---------------------------------------------------------------------------

ARTWORK_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "uploads", "artwork")
)

from app.services.artwork import generate_artwork  # noqa: E402
from app.services.storage import upload_image      # noqa: E402


def _finish_artwork_generation(song_id: uuid.UUID) -> None:
    db: Session = SessionLocal()
    try:
        song = db.get(Song, song_id)
        if not song:
            return

        song.artwork_status = "generating_art"
        db.commit()

        local_path = generate_artwork(
            song_id=str(song_id),
            title=song.title,
            genre=song.genre,
            mood=song.mood,
            prompt=song.prompt,
            uploads_dir=ARTWORK_DIR,
        )

        cover_url = upload_image(local_path, kind="artwork", song_id=str(song_id))

        song.cover_url = cover_url
        song.artwork_status = "complete"
        db.commit()
        logger.info("Artwork complete for song %s", song_id)

    except RuntimeError as exc:
        logger.error("Artwork generation failed for song %s: %s", song_id, exc)
        song = db.get(Song, song_id)
        if song:
            song.artwork_status = "failed"
            db.commit()
    finally:
        db.close()


# ---------------------------------------------------------------------------
# POST /songs/{id}/generate-artwork
# ---------------------------------------------------------------------------

@router.post(
    "/{song_id}/generate-artwork",
    response_model=ArtworkOut,
    status_code=status.HTTP_202_ACCEPTED,
)
def generate_song_artwork(
    song_id: uuid.UUID,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    if song.artwork_status == "generating_art":
        raise HTTPException(status_code=409, detail="Artwork already generating.")

    song.artwork_status = "generating_art"
    db.commit()

    background_tasks.add_task(_finish_artwork_generation, song.id)

    return ArtworkOut(
        song_id=song.id,
        artwork_status="generating_art",
        cover_url=None,
    )


# ---------------------------------------------------------------------------
# GET /songs/{id}/artwork-status
# ---------------------------------------------------------------------------

@router.get("/{song_id}/artwork-status", response_model=ArtworkOut)
def get_artwork_status(
    song_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    song = db.get(Song, song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Song not found.")
    if song.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your song.")
    return ArtworkOut(
        song_id=song.id,
        artwork_status=song.artwork_status or "pending",
        cover_url=song.cover_url,
    )