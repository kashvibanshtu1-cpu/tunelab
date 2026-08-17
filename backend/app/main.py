import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.api import auth, health, songs, favorites, dashboard

app = FastAPI(
    title="MelodyAI API",
    description="Backend for the MelodyAI song generation platform.",
    version="0.1.0",
)

# Allow both local dev and the production Vercel domain
allowed_origins = [settings.frontend_url]
if settings.frontend_production_url:
    allowed_origins.append(settings.frontend_production_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")
for subdir in ("vocals", "mixed", "artwork", "instrumental"):
    os.makedirs(os.path.join(UPLOADS_DIR, subdir), exist_ok=True)

app.mount("/uploads", StaticFiles(directory=os.path.abspath(UPLOADS_DIR)), name="uploads")

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(songs.router)
app.include_router(favorites.router)
app.include_router(dashboard.router)


@app.get("/")
def root():
    return {"message": "MelodyAI API — see /docs for API documentation."}
