"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type MixStatus = "idle" | "starting" | "mixing" | "complete" | "failed";

interface UseMixResult {
  status: MixStatus;
  mixedUrl: string | null;
  error: string | null;
  start: () => Promise<void>;
  isPolling: boolean;
}

const POLL_INTERVAL = 4000;

export function useMixGeneration(
  songId: string,
  initialStatus: string,
  initialMixedUrl: string | null,
  hasTracks: boolean
): UseMixResult {
  const [status, setStatus] = useState<MixStatus>(() => {
    if (initialMixedUrl || initialStatus === "complete") return "complete";
    if (initialStatus === "mixing") return "mixing";
    return "idle";
  });
  const [mixedUrl, setMixedUrl] = useState<string | null>(initialMixedUrl);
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
      const res = await fetch(`/api/songs/${songId}/mix`);
      if (!res.ok) return;
      const data = await res.json();

      if (data.status === "complete") {
        setMixedUrl(data.mixed_url);
        setStatus("complete");
        stopPolling();
      } else if (data.status === "failed") {
        setError("Mixing failed. Please try again.");
        setStatus("failed");
        stopPolling();
      }
    } catch {
      // keep polling
    }
  }, [songId, stopPolling]);

  useEffect(() => {
    if (status === "mixing" && !pollRef.current) {
      setIsPolling(true);
      pollRef.current = setInterval(poll, POLL_INTERVAL);
    }
    return () => stopPolling();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = useCallback(async () => {
    setError(null);
    setStatus("starting");

    const res = await fetch(`/api/songs/${songId}/mix`, { method: "POST" });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "Failed to start mixing.");
      setStatus("failed");
      return;
    }

    setStatus("mixing");
    setIsPolling(true);
    pollRef.current = setInterval(poll, POLL_INTERVAL);
  }, [songId, poll]);

  return { status, mixedUrl, error, start, isPolling };
}
