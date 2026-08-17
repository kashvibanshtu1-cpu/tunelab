from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"
    secret_key: str = "change-me-in-production"
    access_token_expire_minutes: int = 60 * 24 * 7

    # URLs
    frontend_url: str = "http://localhost:3000"
    frontend_production_url: str | None = None   # e.g. https://melodyai.vercel.app
    backend_url: str = "http://localhost:8000"

    # Database
    database_url: str = "postgresql://melodyai:melodyai@localhost:5432/melodyai"

    # AI providers
    openai_api_key: str | None = None        # Phase 2 — lyrics
    replicate_api_key: str | None = None     # Phase 3 — music (optional)
    hf_api_token: str | None = None          # Phase 6 — artwork (free)
    groq_api_key: str | None = None
    # Storage
    cloudinary_url: str | None = None        # Phase 5 — free tier
    aws_access_key_id: str | None = None
    aws_secret_access_key: str | None = None
    aws_s3_bucket: str | None = None


settings = Settings()
