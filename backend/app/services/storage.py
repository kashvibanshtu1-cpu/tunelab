"""
Storage service — Cloudinary (free tier) with local fallback.

Cloudinary free tier: 25 GB storage, 25 GB bandwidth/month, no credit card.
Sign up at: https://cloudinary.com/users/register_free
Then set CLOUDINARY_URL in your .env (copy from the Cloudinary dashboard).

When CLOUDINARY_URL is not set, files are served from the local
FastAPI /uploads/ static mount — perfect for development.
"""

import os
import shutil
import urllib.request
from typing import Literal

from app.core.config import settings

MediaKind = Literal["vocals", "mixed", "instrumental", "artwork"]


def _cloudinary_upload(local_path: str, public_id: str, resource_type: str) -> str:
    import cloudinary
    import cloudinary.uploader
    cloudinary.config(cloudinary_url=settings.cloudinary_url)
    result = cloudinary.uploader.upload(
        local_path,
        resource_type=resource_type,
        public_id=public_id,
        overwrite=True,
    )
    return result["secure_url"]


def upload_audio(local_path: str, kind: MediaKind, song_id: str) -> str:
    """Upload an audio file, return its public URL."""
    public_id = f"melodyai/{kind}/{song_id}"
    if settings.cloudinary_url:
        return _cloudinary_upload(local_path, public_id, resource_type="video")

    # Local fallback
    filename = os.path.basename(local_path)
    base = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "..", "uploads", kind)
    )
    os.makedirs(base, exist_ok=True)
    dest = os.path.join(base, filename)
    if os.path.abspath(local_path) != dest:
        shutil.copy2(local_path, dest)
    return f"{settings.backend_url}/uploads/{kind}/{filename}"


def upload_image(local_path: str, kind: MediaKind, song_id: str) -> str:
    """Upload an image file, return its public URL."""
    public_id = f"melodyai/{kind}/{song_id}"
    if settings.cloudinary_url:
        return _cloudinary_upload(local_path, public_id, resource_type="image")

    filename = os.path.basename(local_path)
    base = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "..", "uploads", kind)
    )
    os.makedirs(base, exist_ok=True)
    dest = os.path.join(base, filename)
    if os.path.abspath(local_path) != dest:
        shutil.copy2(local_path, dest)
    return f"{settings.backend_url}/uploads/{kind}/{filename}"


def download_to_temp(url: str, suffix: str = ".mp3") -> str:
    """Download a remote URL to a temp file. Returns local path."""
    import tempfile
    tmp_fd, tmp_path = tempfile.mkstemp(suffix=suffix)
    os.close(tmp_fd)
    try:
        urllib.request.urlretrieve(url, tmp_path)
    except Exception as exc:
        os.unlink(tmp_path)
        raise RuntimeError(f"Failed to download {url}: {exc}") from exc
    return tmp_path
