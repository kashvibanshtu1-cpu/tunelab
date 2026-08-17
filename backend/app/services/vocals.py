"""
Vocal generation service — Microsoft edge-tts (100% free, no API key).
"""

import os
import uuid
from typing import Optional

import edge_tts

VOICE_MAP: dict[str, dict[str, str]] = {
    "english":    {"female": "en-US-JennyNeural",     "male": "en-US-GuyNeural"},
    "spanish":    {"female": "es-ES-ElviraNeural",    "male": "es-ES-AlvaroNeural"},
    "french":     {"female": "fr-FR-DeniseNeural",    "male": "fr-FR-HenriNeural"},
    "portuguese": {"female": "pt-BR-FranciscaNeural", "male": "pt-BR-AntonioNeural"},
    "hindi":      {"female": "hi-IN-SwaraNeural",     "male": "hi-IN-MadhurNeural"},
    "japanese":   {"female": "ja-JP-NanamiNeural",    "male": "ja-JP-KeitaNeural"},
    "korean":     {"female": "ko-KR-SunHiNeural",     "male": "ko-KR-InJoonNeural"},
    "german":     {"female": "de-DE-KatjaNeural",     "male": "de-DE-ConradNeural"},
    "italian":    {"female": "it-IT-ElsaNeural",      "male": "it-IT-DiegoNeural"},
    "arabic":     {"female": "ar-EG-SalmaNeural",     "male": "ar-EG-ShakirNeural"},
}

PROSODY = "+0%"
PITCH   = "+0Hz"


def pick_voice(language: Optional[str], vocal_type: Optional[str]) -> str:
    lang_key = (language or "english").lower().strip()
    voices = VOICE_MAP.get(lang_key, VOICE_MAP["english"])
    vtype = (vocal_type or "female").lower()
    if "male" in vtype and "female" not in vtype:
        return voices["male"]
    return voices["female"]


def strip_section_headers(lyrics: str) -> str:
    lines = [
        line for line in lyrics.splitlines()
        if not (line.startswith("[") and line.endswith("]"))
    ]
    return "\n".join(line for line in lines if line.strip())


async def generate_vocals(
    lyrics: str,
    language: Optional[str],
    vocal_type: Optional[str],
    song_id: uuid.UUID,
    uploads_dir: str,
) -> str:
    """
    Synthesise vocals and return the local file path.
    Must be awaited from an async context. Raises RuntimeError on failure.
    """
    clean_lyrics = strip_section_headers(lyrics)
    if not clean_lyrics.strip():
        raise RuntimeError("No lyric content to synthesise.")

    voice = pick_voice(language, vocal_type)
    os.makedirs(uploads_dir, exist_ok=True)
    output_path = os.path.join(uploads_dir, f"{song_id}.mp3")

    try:
        communicate = edge_tts.Communicate(clean_lyrics, voice, rate=PROSODY, pitch=PITCH)
        await communicate.save(output_path)
    except Exception as exc:
        raise RuntimeError(f"edge-tts synthesis failed: {exc}") from exc

    if not os.path.exists(output_path):
        raise RuntimeError("edge-tts did not produce an output file.")

    return output_path