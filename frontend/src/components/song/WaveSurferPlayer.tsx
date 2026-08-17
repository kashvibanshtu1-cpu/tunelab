"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface Props {
  src: string;
  title?: string;
  /** Show a download link */
  downloadable?: boolean;
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  return `${m}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
}

/**
 * WaveSurfer v7 waveform player.
 *
 * Dynamically imported at runtime to avoid SSR issues (WaveSurfer.js
 * requires the DOM).  The waveform renders in a gradient matching
 * MelodyAI's pink → purple → blue colour palette.
 */
export default function WaveSurferPlayer({ src, title, downloadable = true }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<import("wavesurfer.js").default | null>(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    let destroyed = false;

    import("wavesurfer.js").then(({ default: WaveSurfer }) => {
      if (destroyed || !containerRef.current) return;

      const ws = WaveSurfer.create({
        container: containerRef.current,
        waveColor: "rgba(124, 58, 237, 0.6)",
        progressColor: "rgba(255, 78, 203, 0.9)",
        cursorColor: "rgba(255,255,255,0.4)",
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        height: 64,
        url: src,
        normalize: true,
      });

      ws.on("ready", () => {
        if (destroyed) return;
        setReady(true);
        setLoading(false);
        setDuration(ws.getDuration());
      });

      ws.on("timeupdate", (t: number) => {
        if (!destroyed) setCurrentTime(t);
      });

      ws.on("finish", () => {
        if (!destroyed) setPlaying(false);
      });

      ws.on("error", () => {
        if (!destroyed) setLoading(false);
      });

      wsRef.current = ws;
    });

    return () => {
      destroyed = true;
      wsRef.current?.destroy();
      wsRef.current = null;
    };
  }, [src]);

  const togglePlay = useCallback(() => {
    if (!wsRef.current || !ready) return;
    wsRef.current.playPause();
    setPlaying((p) => !p);
  }, [ready]);

  const seek = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!wsRef.current || !ready) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      wsRef.current.seekTo(Math.max(0, Math.min(1, ratio)));
    },
    [ready]
  );

  return (
    <div className="glass rounded-xl p-5 space-y-3">
      {title && (
        <p className="text-xs text-zinc-500 truncate">{title}</p>
      )}

      {/* Waveform */}
      <div
        ref={containerRef}
        onClick={seek}
        className={`w-full rounded-lg overflow-hidden cursor-pointer ${
          loading ? "opacity-40" : "opacity-100"
        } transition-opacity`}
        style={{ minHeight: 64 }}
      />

      {loading && (
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-purple animate-ping" />
          Loading waveform…
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={togglePlay}
          disabled={!ready}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-melody shadow-lg hover:scale-105 transition-transform disabled:opacity-40 disabled:scale-100"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" fill="white" className="h-4 w-4">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="white" className="h-4 w-4 translate-x-0.5">
              <path d="M5 3l14 9-14 9V3z" />
            </svg>
          )}
        </button>

        <span className="font-mono text-xs text-zinc-400">
          {formatTime(currentTime)}{" "}
          <span className="text-zinc-600">/</span>{" "}
          {formatTime(duration)}
        </span>

        {downloadable && (
          <a
            href={src}
            download
            className="ml-auto text-xs text-zinc-500 hover:text-white transition-colors"
            title="Download MP3"
          >
            ↓ Download MP3
          </a>
        )}
      </div>
    </div>
  );
}
