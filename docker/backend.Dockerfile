FROM python:3.12-slim

WORKDIR /app

# ffmpeg is required by pydub for audio mixing (Phase 5)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev ffmpeg \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Create upload dirs that FastAPI StaticFiles will serve
RUN mkdir -p uploads/vocals uploads/mixed

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
