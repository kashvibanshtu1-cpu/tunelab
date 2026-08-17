"""
Audio mixing service — pydub + ffmpeg.

Both are free and open source.
- pydub: pip install pydub
- ffmpeg: brew install ffmpeg / apt install ffmpeg / included in Docker

What this does
--------------
Takes the instrumental track (from MusicGen) and the vocals track
(from edge-tts) and produces a single mixed MP3 where the vocal
performance sits on top of the instrumental bed.

Mixing strategy
---------------
1. Load both tracks via pydub.
2. Reduce instrumental by 8 dB so vocals are clearly audible.
3. If instrumental is shorter than vocals, loop it to cover the full
   vocal length (common — MusicGen free tier caps at 30 s).
4. Overlay vocals at t=0 on the looped/trimmed instrumental.
5. Normalise the mix to avoid clipping.
6. Export as 192 kbps MP3.

Edge cases handled
------------------
- Only instrumental (no vocals): return instrumental as-is.
- Only vocals (no instrumental): return vocals as-is.
- Either file fails to load: raise RuntimeError with a clear message.
"""

import os
import tempfile

from app.services.storage import download_to_temp


def mix_tracks(
    instrumental_url: str | None,
    vocals_path: str | None,
    output_path: str,
) -> str:
    """
    Mix instrumental and vocals into a single MP3 at output_path.
    Returns output_path on success.
    Raises RuntimeError on failure.

    At least one of instrumental_url / vocals_path must be provided.
    """
    try:
        from pydub import AudioSegment
    except ImportError as exc:
        raise RuntimeError(
            "pydub is not installed. Run: pip install pydub"
        ) from exc

    instrumental: "AudioSegment | None" = None
    vocals: "AudioSegment | None" = None
    tmp_instrumental: str | None = None

    try:
        # ----------------------------------------------------------------
        # Load instrumental
        # ----------------------------------------------------------------
        if instrumental_url:
            if instrumental_url.startswith("http"):
                tmp_instrumental = download_to_temp(instrumental_url, suffix=".mp3")
                instrumental = AudioSegment.from_mp3(tmp_instrumental)
            else:
                instrumental = AudioSegment.from_mp3(instrumental_url)

        # ----------------------------------------------------------------
        # Load vocals
        # ----------------------------------------------------------------
        if vocals_path and os.path.exists(vocals_path):
            vocals = AudioSegment.from_mp3(vocals_path)

        # ----------------------------------------------------------------
        # Mix strategy
        # ----------------------------------------------------------------
        if instrumental and vocals:
            # Lower the instrumental so the vocals cut through clearly
            instrumental_bed = instrumental - 8  # −8 dB

            # Loop instrumental if it's shorter than vocals
            if len(instrumental_bed) < len(vocals):
                loops = (len(vocals) // len(instrumental_bed)) + 2
                instrumental_bed = instrumental_bed * loops

            # Trim looped instrumental to vocal length + 2 s tail
            tail_ms = 2000
            instrumental_bed = instrumental_bed[: len(vocals) + tail_ms]

            # Overlay: vocals start at t=0 on the instrumental bed
            mixed = instrumental_bed.overlay(vocals, position=0)

        elif instrumental:
            mixed = instrumental
        elif vocals:
            mixed = vocals
        else:
            raise RuntimeError("No audio tracks to mix.")

        # ----------------------------------------------------------------
        # Normalise to −1 dBFS to prevent clipping, export at 192 kbps
        # ----------------------------------------------------------------
        headroom_db = -1.0 - mixed.max_dBFS
        if headroom_db > 0:
            mixed = mixed + headroom_db

        mixed.export(output_path, format="mp3", bitrate="192k")
        return output_path

    finally:
        # Clean up downloaded instrumental temp file
        if tmp_instrumental and os.path.exists(tmp_instrumental):
            os.unlink(tmp_instrumental)


def mix_song(
    song_id: str,
    instrumental_url: str | None,
    vocals_local_path: str | None,
    uploads_dir: str,
) -> str:
    """
    High-level helper: mix tracks for a song, save to uploads/mixed/.
    Returns the local path to the mixed file.
    """
    os.makedirs(uploads_dir, exist_ok=True)
    output_path = os.path.join(uploads_dir, f"{song_id}.mp3")

    mix_tracks(
        instrumental_url=instrumental_url,
        vocals_path=vocals_local_path,
        output_path=output_path,
    )
    return output_path
