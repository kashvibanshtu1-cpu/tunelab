"""
Lyrics generation — Hugging Face Router API (free).
"""
import json
import re
import urllib.request
import urllib.error
from typing import Optional
from app.core.config import settings
from app.schemas.song import LyricsSection

def generate_lyrics(
    prompt: str,
    genre: Optional[str] = None,
    mood: Optional[str] = None,
    language: Optional[str] = None,
    tempo: Optional[str] = None,
    instruments: Optional[str] = None,
    vocal_type: Optional[str] = None,
) -> tuple[str, list[LyricsSection]]:

    if not settings.hf_api_token:
        raise RuntimeError("HF_API_TOKEN is not configured.")

    parts = [f"Song description: {prompt}"]
    if genre: parts.append(f"Genre: {genre}")
    if mood: parts.append(f"Mood: {mood}")
    if language: parts.append(f"Language: {language}")
    user_message = "\n".join(parts)

    system_prompt = """You are an expert songwriter. Write complete song lyrics.
Respond ONLY with valid JSON like this exact format:
{"title": "Song Title", "sections": [{"label": "Verse 1", "lines": ["line1", "line2", "line3", "line4"]}, {"label": "Chorus", "lines": ["line1", "line2", "line3", "line4"]}, {"label": "Verse 2", "lines": ["line1", "line2", "line3", "line4"]}, {"label": "Chorus", "lines": ["line1", "line2", "line3", "line4"]}, {"label": "Bridge", "lines": ["line1", "line2"]}, {"label": "Outro", "lines": ["line1", "line2"]}]}"""

    payload = json.dumps({
        "model": "Qwen/Qwen2.5-72B-Instruct",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message}
        ],
        "max_tokens": 1000,
        "temperature": 0.8
    }).encode()

    req = urllib.request.Request(
        "https://router.huggingface.co/v1/chat/completions",
        data=payload,
        headers={
            "Authorization": f"Bearer {settings.hf_api_token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            body = json.loads(resp.read())
    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode()
        raise RuntimeError(f"HF API error {exc.code}: {error_body}") from exc
    except Exception as exc:
        raise RuntimeError(f"Failed to reach HF: {exc}") from exc

    raw_content = body["choices"][0]["message"]["content"]

    json_match = re.search(r'\{.*\}', raw_content, re.DOTALL)
    if not json_match:
        raise RuntimeError(f"No JSON found in response: {raw_content[:200]}")

    try:
        data = json.loads(json_match.group(0))
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Could not parse JSON: {exc}") from exc

    title = data.get("title", "Untitled")
    sections = [
        LyricsSection(label=s["label"], lines=s["lines"])
        for s in data.get("sections", [])
    ]

    return title, sections