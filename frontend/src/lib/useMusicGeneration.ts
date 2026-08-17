"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type GenStatus =
  | "idle"
  | "starting"
  | "generating_music"
  | "music_complete"
  | "failed";

interface UseMusicGenerationResult {
  status: GenStatus;
  audioUrl: string | null;
  error: string | null;
  start: () => Promise<void>;
  isPolling: boolean;
}

const POLL_INTERVAL = 4000; // ms

/**
 * Manages the full music generation lifecycle for a song:
 *   1. POST /api/songs/{id}/generate-music  → 202, starts background job
 *   2. Poll  GET /api/songs/{id}/generate-music every 4 s
 *   3. Stop when status is "music_complete" or "failed"
 */
export function useMusicGeneration(
  songId: string,
  initialStatus: string,
  initialAudioUrl: string | null
): UseMusicGenerationResult {
  const [status, setStatus] = useState<GenStatus>(() => {
    if (initialAudioUrl) return "music_complete";
    if (initialStatus === "generating_music") return "generating_music";
    return "idle";
  });
  const [audioUrl, setAudioUrl] = useState<string | null>(initialAudioUrl);
  const [error, setError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/songs/${songId}/generate-music`);
      if (!res.ok) return;
      const data = await res.json();

      if (data.status === "music_complete") {
        setAudioUrl(data.audio_url);
        setStatus("music_complete");
        stopPolling();
      } else if (data.status === "failed") {
        setError("Music generation failed. You can try again.");
        setStatus("failed");
        stopPolling();
      }
      // else still generating — keep polling
    } catch {
      // network blip — keep polling
    }
  }, [songId, stopPolling]);

  // If we mount with generating_music in progress, resume polling
  useEffect(() => {
    if (status === "generating_music" && !pollRef.current) {
      setIsPolling(true);
      pollRef.current = setInterval(poll, POLL_INTERVAL);
    }
    return () => stopPolling();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = useCallback(async () => {
    setError(null);
    setStatus("starting");

    const res = await fetch(`/api/songs/${songId}/generate-music`, {
      method: "POST",
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Failed to start music generation.");
      setStatus("failed");
      return;
    }

    setStatus("generating_music");
    setIsPolling(true);
    pollRef.current = setInterval(poll, POLL_INTERVAL);
  }, [songId, poll]);

  return { status, audioUrl, error, start, isPolling };
}
