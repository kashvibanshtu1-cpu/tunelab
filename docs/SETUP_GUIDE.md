# MelodyAI — Complete Setup Guide

This guide covers everything from unzipping the project to having a live, deployed song generator. Follow it top to bottom in one sitting, or stop after the local dev section if you just want to run it on your machine.

---

## What you're building

A full-stack AI music platform where you describe a song and get back:
- AI-generated lyrics (GPT-4o-mini)
- Instrumental music (Meta MusicGen via Replicate)
- Vocals (Microsoft edge-tts — completely free)
- Mixed audio track (pydub + ffmpeg — free)
- Album artwork (Stable Diffusion via Hugging Face — free)

**Cost to run locally:** ~$0.002 per song for lyrics, ~$0.07 per song for music, ~$0 for everything else.

---

## Part 1 — Prerequisites

Install these before anything else.

### Node.js 18+
Download from https://nodejs.org (choose the LTS version).

Verify: `node --version` → should show v18 or higher.

### Python 3.11+
Download from https://python.org.

Verify: `python --version` → should show 3.11 or higher.

### Docker Desktop
Download from https://www.docker.com/products/docker-desktop.

This runs your local Postgres database. Open Docker Desktop and make sure it says "Engine running" before continuing.

### ffmpeg (required for audio mixing)
ffmpeg is used by pydub to mix your instrumental and vocal tracks.

**macOS:**
```bash
brew install ffmpeg
```

**Windows:**
1. Download from https://ffmpeg.org/download.html (get the "essentials" build)
2. Extract and add the `bin/` folder to your system PATH
3. Verify: `ffmpeg -version`

**Ubuntu/Debian:**
```bash
sudo apt update && sudo apt install ffmpeg
```

---

## Part 2 — API keys

Collect all your keys before starting. Open each link, sign up if needed, and paste the keys somewhere safe (a notepad is fine — you'll copy them into `.env` files shortly).

### OpenAI (for lyrics) — Phase 2
- Go to: https://platform.openai.com
- Sign up → **API keys** → **Create new secret key**
- You get **$5 free credit** on a new account (enough for ~2500 songs)
- Copy your key: `sk-...`

### Replicate (for music) — Phase 3
- Go to: https://replicate.com
- Sign up with GitHub → **Account** → **API tokens** → **Create token**
- You get free trial credits on signup (~10 music generations)
- Copy your key: `r8_...`

### Hugging Face (for artwork) — Phase 6 — FREE
- Go to: https://huggingface.co
- Sign up → **Settings** → **Access Tokens** → **New token**
- Select **Read** permission (that's all you need)
- Copy your token: `hf_...`

### Cloudinary (for file storage) — Phase 5 — FREE
- Go to: https://cloudinary.com/users/register_free
- Sign up (no credit card required)
- On your dashboard, find **API Environment variable** — it looks like:
  `cloudinary://123456789012345:abcdefghijklmnop@your-cloud-name`
- Copy the whole thing

---

## Part 3 — Project setup

### Step 1 — Unzip

Extract `melodyai-phase8.zip` anywhere on your computer. For example:

```
~/projects/melodyai/
```

You should see these folders:
```
melodyai/
├── frontend/
├── backend/
├── docker/
└── docs/
```

### Step 2 — Configure the backend

```bash
cd melodyai/backend
cp .env.example .env
```

Open `backend/.env` in any text editor and fill in your values:

```env
# Required — generate this yourself (any random string, 32+ characters)
# On Mac/Linux: openssl rand -base64 32
SECRET_KEY=your-long-random-string-here

# Your database (leave as-is if using Docker)
DATABASE_URL=postgresql://melodyai:melodyai@localhost:5432/melodyai

# Where your frontend lives
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000

# Paste your keys from Part 2
OPENAI_API_KEY=sk-...
REPLICATE_API_KEY=r8_...
HF_API_TOKEN=hf_...
CLOUDINARY_URL=cloudinary://...
```

### Step 3 — Configure the frontend

```bash
cd melodyai/frontend
cp .env.example .env.local
```

Open `frontend/.env.local` and fill in:

```env
# Required — must match your backend URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Required — generate this (same command as SECRET_KEY above, use a different value)
NEXTAUTH_SECRET=another-long-random-string
NEXTAUTH_URL=http://localhost:3000
```

---

## Part 4 — Running locally

Run each of these in a separate terminal window.

### Terminal 1 — Start Postgres

```bash
cd melodyai/docker
docker compose up postgres
```

Wait until you see `database system is ready to accept connections`. Leave this terminal open.

### Terminal 2 — Start the backend

```bash
cd melodyai/backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install all dependencies
pip install -r requirements.txt

# Run database migrations (creates all tables)
alembic upgrade head

# Start the API server
uvicorn app.main:app --reload
```

The backend is running at **http://localhost:8000**.
Browse the interactive API docs at **http://localhost:8000/docs**.

### Terminal 3 — Start the frontend

```bash
cd melodyai/frontend
npm install
npm run dev
```

The app is running at **http://localhost:3000**.

### Try it

1. Open http://localhost:3000
2. Click **Start writing** → **Create an account**
3. Fill in the signup form and log in
4. Go to **New song**
5. Describe a song: *"A calm indie folk song about missing home, in English"*
6. Click **Generate Song** — lyrics appear in ~10 seconds
7. On the song page, click **Generate Music** (takes 1–2 min)
8. Click **Generate Vocals** (takes ~15 sec)
9. Click **Mix Tracks** (takes ~5 sec)
10. Click **Generate Cover Art** (takes ~30 sec)

---

## Part 5 — Deployment

Skip this section if you only want to run locally.

### Deploy the frontend to Vercel

Vercel is the easiest way to host a Next.js app. The free tier is enough.

1. Push your project to a GitHub repository
2. Go to https://vercel.com → **Add New Project** → import your repo
3. Set the **Root Directory** to `frontend`
4. Add these environment variables in the Vercel dashboard:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | Your Railway backend URL (from next step) |
| `NEXTAUTH_SECRET` | Same secret as your local `.env.local` |
| `NEXTAUTH_URL` | Your Vercel app URL, e.g. `https://melodyai.vercel.app` |

5. Click **Deploy**. Vercel auto-detects Next.js and handles everything.

### Deploy the backend to Railway

Railway runs your FastAPI backend and Postgres database.

1. Go to https://railway.app → **New Project** → **Deploy from GitHub**
2. Select your repo and set the **Root Directory** to `backend`
3. Railway detects the `Procfile` and uses:
   ```
   alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
4. Add a **Postgres** plugin from the Railway dashboard (it auto-sets `DATABASE_URL`)
5. Add these environment variables in Railway:

| Variable | Value |
|---|---|
| `SECRET_KEY` | Your secret key |
| `FRONTEND_URL` | Your Vercel URL, e.g. `https://melodyai.vercel.app` |
| `FRONTEND_PRODUCTION_URL` | Same as above |
| `BACKEND_URL` | Your Railway URL, e.g. `https://melodyai-api.railway.app` |
| `OPENAI_API_KEY` | `sk-...` |
| `REPLICATE_API_KEY` | `r8_...` |
| `HF_API_TOKEN` | `hf_...` |
| `CLOUDINARY_URL` | `cloudinary://...` |

6. Railway deploys automatically. Copy your Railway URL (e.g. `https://melodyai-api.railway.app`)
7. Go back to Vercel and update `NEXT_PUBLIC_API_URL` to your Railway URL
8. Redeploy on Vercel (or it auto-redeploys on the next push)

### Final check

Visit your Vercel URL, sign up, and generate a song end-to-end. Everything should work identically to local.

---

## Part 6 — Troubleshooting

### "Cannot connect to database"
Make sure Docker Desktop is running and you ran `docker compose up postgres` before starting the backend.

### "OPENAI_API_KEY is not configured"
You haven't added the key to `backend/.env`. Open that file and add `OPENAI_API_KEY=sk-...`.

### "Replicate API error 402"
Your Replicate free credits are used up. Add a payment method at https://replicate.com/account/billing — music generation costs ~$0.07 per track.

### "Artwork generation failed"
The Hugging Face model may be loading (cold start). The service retries automatically — try clicking Generate Cover Art again after a minute.

### "Audio mixing failed — ffmpeg not found"
ffmpeg is not installed or not on your PATH. Follow the ffmpeg installation steps in Part 1.

### Vocals generate but sound robotic
This is expected — edge-tts produces speech, not singing. It's the only completely free option. For melodic singing you would need a paid service like Suno or ACE-Step.

### "CORS error" in browser on production
Make sure `FRONTEND_PRODUCTION_URL` in Railway exactly matches your Vercel URL (include `https://`, no trailing slash).

### Local uploads disappear on backend restart
This is normal when running with Docker if you don't have the `melodyai_uploads` volume mounted. Either use `docker compose up` (which mounts the volume) or set `CLOUDINARY_URL` so files go to the cloud instead.

---

## Part 7 — Cost summary

| Service | What for | Free tier | Paid |
|---|---|---|---|
| OpenAI | Lyrics | $5 credit on signup | ~$0.002/song |
| Replicate | Instrumental music | Trial credits | ~$0.07/30s track |
| edge-tts | Vocals | Always free | — |
| pydub/ffmpeg | Audio mixing | Always free | — |
| Hugging Face | Album artwork | ~1000 req/month free | — |
| Cloudinary | File storage | 25 GB free | — |
| Vercel | Frontend hosting | Free hobby tier | — |
| Railway | Backend hosting | $5 trial credit | ~$5/month |

**A single complete song** (lyrics + music + vocals + mix + artwork) costs approximately **$0.07** once your OpenAI free credit runs out, almost all of which is the Replicate music generation.

---

## Project structure reference

```
melodyai/
├── frontend/                    Next.js 15 app
│   ├── src/app/                 App Router pages
│   │   ├── api/                 Next.js API proxies (auth bridge)
│   │   ├── dashboard/           Protected pages
│   │   └── (landing)/           Public landing page
│   ├── src/components/          Reusable components
│   │   ├── song/                Song-specific components
│   │   └── dashboard/           Dashboard components
│   └── src/lib/                 Hooks, types, API helpers
│
├── backend/                     FastAPI app
│   ├── app/
│   │   ├── api/                 Route handlers
│   │   ├── core/                Config, DB, security, deps
│   │   ├── models/              SQLAlchemy models
│   │   ├── schemas/             Pydantic schemas
│   │   └── services/            AI generation services
│   ├── alembic/                 Database migrations
│   └── uploads/                 Local file storage (dev only)
│
├── docker/
│   ├── docker-compose.yml       Local dev stack
│   └── backend.Dockerfile       Backend container
│
└── docs/
    ├── SETUP_GUIDE.md           This file
    └── architecture.md          Technical decisions
```

---

## Tech stack summary

| Layer | Technology | Why |
|---|---|---|
| Frontend | Next.js 15 + TypeScript | App Router, SSR, great DX |
| Styling | Tailwind CSS | Utility-first, fast iteration |
| Animation | Framer Motion | Smooth, declarative animations |
| Auth | Auth.js (NextAuth) | Self-hosted, no vendor lock-in |
| Waveform | WaveSurfer.js v7 | Best-in-class audio visualization |
| Backend | FastAPI + Python | Fast, typed, async-ready |
| Database | PostgreSQL | Reliable, relational, great ORM support |
| Migrations | Alembic | Schema versioning alongside SQLAlchemy |
| Lyrics AI | OpenAI GPT-4o-mini | Cheap, structured JSON output |
| Music AI | Meta MusicGen (Replicate) | State of the art, accessible API |
| Vocals | Microsoft edge-tts | Free, 300+ voices, no API key |
| Mixing | pydub + ffmpeg | Open source, rock solid |
| Artwork | Stable Diffusion XL (HF) | Free inference API |
| Storage | Cloudinary | Generous free tier, great CDN |
| Deployment | Vercel + Railway | Zero-config, great free tiers |
