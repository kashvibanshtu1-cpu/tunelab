"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type ArtworkStatus = "idle" | "starting" | "generating_art" | "complete" | "failed";

interface UseArtworkResult {
  status: ArtworkStatus;
  coverUrl: string | null;
  error: string | null;
  start: () => Promise<void>;
  isPolling: boolean;
}

const POLL_INTERVAL = 5000; // HF image gen takes ~15–30s

export function useArtworkGeneration(
  songId: string,
  initialArtworkStatus: string | null,
  initialCoverUrl: string | null
): UseArtworkResult {
  const [status, setStatus] = useState<ArtworkStatus>(() => {
    if (initialCoverUrl || initialArtworkStatus === "complete") return "complete";
    if (initialArtworkStatus === "generating_art") return "generating_art";
    return "idle";
  });
  const [coverUrl, setCoverUrl] = useState<string | null>(initialCoverUrl);
  const [error, setError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
    setIsPolling(false);
  }, []);

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/songs/${songId}/generate-artwork`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.artwork_status === "complete") {
        setCoverUrl(data.cover_url);
        setStatus("complete");
        stopPolling();
      } else if (data.artwork_status === "failed") {
        setError("Artwork generation failed. Please try again.");
        setStatus("failed");
        stopPolling();
      }
    } catch { /* keep polling */ }
  }, [songId, stopPolling]);

  useEffect(() => {
    if (status === "generating_art" && !pollRef.current) {
      setIsPolling(true);
      pollRef.current = setInterval(poll, POLL_INTERVAL);
    }
    return () => stopPolling();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = useCallback(async () => {
    setError(null);
    setStatus("starting");
    const res = await fetch(`/api/songs/${songId}/generate-artwork`, { method: "POST" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Failed to start artwork generation.");
      setStatus("failed");
      return;
    }
    setStatus("generating_art");
    setIsPolling(true);
    pollRef.current = setInterval(poll, POLL_INTERVAL);
  }, [songId, poll]);

  return { status, coverUrl, error, start, isPolling };
}
