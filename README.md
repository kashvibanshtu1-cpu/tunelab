# MelodyAI

Describe a song in plain language — get back lyrics, instrumental, AI vocals, album art, and a mixed downloadable track.

**→ See [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md) for the full setup and deployment guide.**

## Quick start (local)

```bash
# 1. Start Postgres
cd docker && docker compose up postgres

# 2. Backend
cd ../backend && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in your keys
alembic upgrade head
uvicorn app.main:app --reload

# 3. Frontend
cd ../frontend
npm install
cp .env.example .env.local   # fill in NEXTAUTH_SECRET + NEXTAUTH_URL
npm run dev
```

App runs at http://localhost:3000 · API at http://localhost:8000 · API docs at http://localhost:8000/docs

## Phases built

| Phase | What was built |
|---|---|
| 1 | Project setup, Auth.js, landing page |
| 2 | Song form, lyrics generation (GPT-4o-mini) |
| 3 | Music generation (MusicGen via Replicate) |
| 4 | Vocal synthesis (edge-tts — free) |
| 5 | Audio mixing (pydub), WaveSurfer player, Cloudinary storage |
| 6 | Album artwork (Stable Diffusion via Hugging Face — free) |
| 7 | Dashboard: favorites, search, filter chips, stats, delete |
| 8 | Deployment (Vercel + Railway), consolidated setup guide |

## Cost per song

| Step | Cost |
|---|---|
| Lyrics | ~$0.002 ($5 free credit on signup) |
| Music | ~$0.07 (free trial credits) |
| Vocals | $0 — edge-tts is always free |
| Mixing | $0 — pydub is open source |
| Artwork | $0 — Hugging Face free tier |
| Storage | $0 — Cloudinary 25 GB free tier |
