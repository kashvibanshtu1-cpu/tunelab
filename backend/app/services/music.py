"""
Music generation service — runs Facebook's MusicGen model directly on
this computer using the transformers library. No API key, no payment,
no internet call needed once the model is downloaded the first time.
"""

import os
import scipy.io.wavfile
from transformers import pipeline
from pydub import AudioSegment

_synth = None  # loaded once, reused for every song


def build_music_prompt(song_prompt, genre, mood, tempo, instruments) -> str:
    parts = [song_prompt]
    if genre:
        parts.append(f"{genre} genre")
    if mood:
        parts.append(f"{mood} mood")
    if tempo:
        parts.append(f"{tempo} bpm")
    if instruments:
        parts.append(f"featuring {instruments}")
    return ", ".join(parts)


def _get_synth():
    """Load the model once (first call only) and keep reusing it."""
    global _synth
    if _synth is None:
        _synth = pipeline("text-to-audio", "facebook/musicgen-small")
    return _synth


def generate_music(prompt: str, output_path: str, duration: int = 15) -> str:
    """
    Turns a text prompt into a music file running fully on this computer.
    Returns the local file path. Raises RuntimeError if something goes wrong.
    """
    try:
        synth = _get_synth()
        max_new_tokens = int(duration * 50)  # roughly 50 tokens per second of audio
        result = synth(prompt, forward_params={"do_sample": True, "max_new_tokens": max_new_tokens})
        audio = result["audio"]
        rate = result["sampling_rate"]
    except Exception as exc:
        raise RuntimeError(f"Music generation failed: {exc}") from exc

    folder = os.path.dirname(output_path)
    if folder:
        os.makedirs(folder, exist_ok=True)

    # The model gives us a raw audio wave first, saved as a temporary .wav file
    wav_path = output_path.rsplit(".", 1)[0] + ".wav"
    audio_data = audio[0] if audio.ndim > 1 else audio
    scipy.io.wavfile.write(wav_path, rate=rate, data=audio_data)

    # Convert that .wav into the .mp3 the rest of the app expects
    sound = AudioSegment.from_wav(wav_path)
    sound.export(output_path, format="mp3")
    os.remove(wav_path)

    if not os.path.exists(output_path):
        raise RuntimeError("Music generation did not produce an output file.")

    return output_path