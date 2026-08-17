"use client";

import { useMusicGeneration } from "@/lib/useMusicGeneration";
import WaveSurferPlayer from "./WaveSurferPlayer";

interface Props {
  songId: string;
  songTitle: string;
  initialStatus: string;
  initialAudioUrl: string | null;
  /** Whether lyrics exist — music can only be generated after lyrics */
  hasLyrics: boolean;
}

export default function MusicSection({
  songId,
  songTitle,
  initialStatus,
  initialAudioUrl,
  hasLyrics,
}: Props) {
  const { status, audioUrl, error, start, isPolling } = useMusicGeneration(
    songId,
    initialStatus,
    initialAudioUrl
  );

  if (status === "music_complete" && audioUrl) {
    return (
      <div className="bg-white rounded-[10px] border-l-[3px] border-lab-teal shadow-sm p-4">
        <p className="font-mono text-[11px] tracking-wide text-lab-teal-dark mb-3">MUSIC</p>
        <WaveSurferPlayer src={audioUrl} title={songTitle} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[10px] border-l-[3px] border-lab-teal shadow-sm p-4">
      <p className="font-mono text-[11px] tracking-wide text-lab-teal-dark mb-3">MUSIC</p>

      {status === "generating_music" || isPolling ? (
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="flex items-end gap-[3px] h-8">
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-lab-teal animate-pulse"
                style={{
                  height: `${30 + ((i * 17) % 40)}%`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
          <p className="text-sm text-lab-ink">Composing your track…</p>
          <p className="text-xs text-lab-muted">This usually takes a couple of minutes</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-2">
          {!hasLyrics && (
            <p className="text-xs text-lab-muted text-center">
              Generate lyrics first before composing music.
            </p>
          )}

          {error && (
            <p className="text-sm text-lab-pink-dark text-center">{error}</p>
          )}

          <button
            onClick={start}
            disabled={!hasLyrics || status === "starting"}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-lab-teal py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.01] hover:bg-lab-teal-dark disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
          >
            <i className="ti ti-music" aria-hidden="true" />
            {status === "starting" ? "Starting…" : "Generate music"}
          </button>

          <p className="text-xs text-lab-muted/70 text-center">
            Free · runs locally on your device
          </p>
        </div>
      )}
    </div>
  );
}