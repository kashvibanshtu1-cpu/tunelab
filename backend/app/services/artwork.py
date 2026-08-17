"""
Album artwork generation — Hugging Face Inference Providers (free tier).

Model used: black-forest-labs/FLUX.1-dev
This is the current, actively-supported free image model recommended by
Hugging Face as of 2026. Older Stable Diffusion models were deprecated
from the free hosted tier, which is why this replaced them.

We use huggingface_hub's InferenceClient, which automatically finds
whichever provider currently hosts the model, instead of hardcoding one
specific provider URL that can break when providers change.

Configuration
-------------
Set HF_API_TOKEN in your .env file.
Get a free token at: https://huggingface.co/settings/tokens
(Needs the "Make calls to Inference Providers" permission enabled)
"""

import os
from typing import Optional

from huggingface_hub import InferenceClient
from app.core.config import settings

HF_MODEL = "black-forest-labs/FLUX.1-dev"

# Genre → visual style mapping for better prompts
GENRE_STYLES: dict[str, str] = {
    "pop":        "colorful neon, glossy, modern pop aesthetic",
    "rock":       "dark dramatic lighting, electric energy, concert atmosphere",
    "hip-hop":    "urban cityscape, graffiti art, bold typography aesthetic",
    "r&b":        "moody warm tones, velvet textures, sophisticated",
    "jazz":       "smoky club atmosphere, cool blues and golds, noir",
    "classical":  "ornate baroque style, gold leaf, concert hall grandeur",
    "electronic": "glowing neon circuits, cyberpunk, abstract geometry",
    "folk":       "earthy natural tones, watercolor, pastoral landscape",
    "country":    "golden hour sunset, americana, rustic warmth",
    "metal":      "dark fantasy, fire and lightning, dramatic shadows",
    "reggae":     "tropical colors, sun and ocean, vibrant warmth",
    "indie":      "vintage film grain, muted pastels, lo-fi aesthetic",
}

MOOD_STYLES: dict[str, str] = {
    "happy":      "bright warm sunlight, uplifting",
    "sad":        "rain, soft blue tones, melancholic",
    "energetic":  "dynamic motion blur, explosive energy",
    "calm":       "serene, soft focus, gentle gradients",
    "romantic":   "roses, candlelight, warm golden bokeh",
    "angry":      "fire, storm, intense red and black",
    "nostalgic":  "vintage sepia, film grain, retro",
    "mysterious": "fog, shadows, moonlight",
    "hopeful":    "dawn light, sunrise, soft golden rays",
    "dark":       "deep shadows, low key lighting, ominous",
}


def build_artwork_prompt(
    title: str,
    genre: Optional[str],
    mood: Optional[str],
    prompt: str,
) -> str:
    """Build a prompt optimised for album cover art."""
    parts = ["album cover art, digital painting, highly detailed, vibrant colors, 4k"]

    if genre:
        style = GENRE_STYLES.get(genre.lower(), "")
        if style:
            parts.append(style)
        else:
            parts.append(f"{genre} music aesthetic")

    if mood:
        mood_style = MOOD_STYLES.get(mood.lower(), "")
        if mood_style:
            parts.append(mood_style)

    short_desc = prompt[:80].rstrip()
    parts.append(f"inspired by: {short_desc}")

    parts.extend([
        "no text, no typography, no watermark",
        "award winning album artwork",
        "cinematic composition",
    ])

    return ", ".join(parts)


def generate_artwork(
    song_id: str,
    title: str,
    genre: Optional[str],
    mood: Optional[str],
    prompt: str,
    uploads_dir: str,
) -> str:
    """
    Generate album artwork and save as a JPEG file.
    Returns the local file path.
    Raises RuntimeError on failure.
    """
    if not settings.hf_api_token:
        raise RuntimeError(
            "HF_API_TOKEN is not configured. "
            "Get a free token at https://huggingface.co/settings/tokens"
        )

    art_prompt = build_artwork_prompt(title, genre, mood, prompt)

    try:
        client = InferenceClient(token=settings.hf_api_token)
        image = client.text_to_image(
            art_prompt,
            model=HF_MODEL,
            width=512,
            height=512,
        )
    except Exception as exc:
        raise RuntimeError(f"Artwork generation failed: {exc}") from exc

    os.makedirs(uploads_dir, exist_ok=True)
    output_path = os.path.join(uploads_dir, f"{song_id}.jpg")
    image.save(output_path)

    if not os.path.exists(output_path):
        raise RuntimeError("Artwork generation did not produce an output file.")

    return output_path