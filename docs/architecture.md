# Architecture

## Overview

MelodyAI is a two-service app: a Next.js frontend (UI, auth session handling, static rendering) and a FastAPI backend (business logic, database, and — in later phases — orchestration of the AI generation pipeline).

```
┌─────────────┐      Auth.js session       ┌──────────────┐
│   Next.js   │ ◄────────────────────────► │   Browser    │
│  frontend   │                             └──────────────┘
└──────┬──────┘
       │ REST (fetch)
       ▼
┌─────────────┐      SQLAlchemy ORM        ┌──────────────┐
│   FastAPI   │ ◄────────────────────────► │  PostgreSQL  │
│   backend   │                             └──────────────┘
└──────┬──────┘
       │ (Phase 2+)
       ▼
┌────────────────────────────────────────────┐
│  AI pipeline: lyrics → music → vocals →     │
│  mix → artwork → storage (S3/Cloudinary)    │
└────────────────────────────────────────────┘
```

## Why Auth.js + a FastAPI credentials endpoint

Auth.js owns session issuance and cookies on the Next.js side (so server components can call `getServerSession` directly). Its Credentials provider delegates the actual password check to FastAPI's `/auth/login`, which is the single source of truth for user records. This keeps all business data — including the password hash — in Postgres rather than duplicating user state across two systems.

Signup is a plain REST call to `/auth/signup` (not run through Auth.js) because Auth.js's Credentials provider is designed for sign-in, not account creation. After a successful signup, the frontend immediately calls `signIn()` so the new user lands in an authenticated session without a second form.

## Database design

Matches the spec's schema:

- `users (id, name, email, hashed_password, is_admin, created_at)`
- `songs (id, user_id, title, prompt, lyrics, genre, mood, language, duration, audio_url, cover_url, status, created_at)`
- `favorites (id, user_id, song_id, created_at)` — unique on `(user_id, song_id)` so a song can't be favorited twice

`songs.status` is an addition beyond the original spec: the generation pipeline (Phases 2–6) is multi-step and asynchronous, so the song row needs a status field to drive the "real-time generation progress" bonus feature and to let the frontend poll or subscribe for updates.

## What's deferred to later phases

- AI provider integrations (OpenAI, MusicGen, image generation) — config placeholders exist now, calls are wired in Phases 2, 3, 6
- S3/Cloudinary upload — placeholders exist, used once audio/art exist to store (Phase 5–6)
- WaveSurfer.js waveform player — added once there's real audio to visualize (Phase 5+)
- Admin panel, dashboard analytics — Phase 7
- Deployment configs for Vercel/Railway — Phase 8
