"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type VocalStatus =
  | "idle"
  | "starting"
  | "generating_vocals"
  | "vocals_complete"
  | "failed";

interface UseVocalGenerationResult {
  status: VocalStatus;
  vocalsUrl: string | null;
  error: string | null;
  start: () => Promise<void>;
  isPolling: boolean;
}

const POLL_INTERVAL = 3000; // ms — edge-tts is fast (~5–15s), poll more frequently

export function useVocalGeneration(
  songId: string,
  initialStatus: string,
  initialVocalsUrl: string | null
): UseVocalGenerationResult {
  const [status, setStatus] = useState<VocalStatus>(() => {
    if (initialVocalsUrl) return "vocals_complete";
    if (initialStatus === "generating_vocals") return "generating_vocals";
    return "idle";
  });
  const [vocalsUrl, setVocalsUrl] = useState<string | null>(initialVocalsUrl);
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
      const res = await fetch(`/api/songs/${songId}/generate-vocals`);
      if (!res.ok) return;
      const data = await res.json();

      if (data.status === "vocals_complete") {
        setVocalsUrl(data.vocals_url);
        setStatus("vocals_complete");
        stopPolling();
      } else if (data.status === "failed") {
        setError("Vocal generation failed. Please try again.");
        setStatus("failed");
        stopPolling();
      }
    } catch {
      // network blip — keep polling
    }
  }, [songId, stopPolling]);

  // Resume polling if we mount mid-generation
  useEffect(() => {
    if (status === "generating_vocals" && !pollRef.current) {
      setIsPolling(true);
      pollRef.current = setInterval(poll, POLL_INTERVAL);
    }
    return () => stopPolling();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = useCallback(async () => {
    setError(null);
    setStatus("starting");

    const res = await fetch(`/api/songs/${songId}/generate-vocals`, {
      method: "POST",
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Failed to start vocal generation.");
      setStatus("failed");
      return;
    }

    setStatus("generating_vocals");
    setIsPolling(true);
    pollRef.current = setInterval(poll, POLL_INTERVAL);
  }, [songId, poll]);

  return { status, vocalsUrl, error, start, isPolling };
}
