"use client";

import { useMixGeneration } from "@/lib/useMixGeneration";
import WaveSurferPlayer from "./WaveSurferPlayer";

interface Props {
  songId: string;
  songTitle: string;
  initialStatus: string;
  initialMixedUrl: string | null;
  hasMusic: boolean;
  hasVocals: boolean;
}

export default function MixSection({
  songId,
  songTitle,
  initialStatus,
  initialMixedUrl,
  hasMusic,
  hasVocals,
}: Props) {
  const hasTracks = hasMusic || hasVocals;
  const { status, mixedUrl, error, start, isPolling } = useMixGeneration(
    songId,
    initialStatus,
    initialMixedUrl,
    hasTracks
  );

  /* ── Final mixed track ─────────────────────────────────────── */
  if (status === "complete" && mixedUrl) {
    return (
      <div className="bg-white rounded-[10px] border-l-[3px] border-lab-green shadow-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <p className="font-mono text-[11px] tracking-wide text-lab-green-dark">FINAL MIX</p>
          <span className="rounded-full bg-lab-green/15 px-2 py-0.5 text-[11px] text-lab-green-dark">
            Complete
          </span>
        </div>
        <WaveSurferPlayer
          src={mixedUrl}
          title={songTitle}
          downloadable
        />
      </div>
    );
  }

  /* ── Mixing in progress ────────────────────────────────────── */
  if (status === "mixing" || isPolling) {
    return (
      <div className="bg-white rounded-[10px] border-l-[3px] border-lab-green shadow-sm p-4">
        <p className="font-mono text-[11px] tracking-wide text-lab-green-dark mb-3">FINAL MIX</p>
        <div className="flex flex-col items-center gap-3 py-6">
          <div className="flex items-end gap-[3px] h-8">
            {Array.from({ length: 16 }).map((_, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-lab-green"
                style={{
                  height: `${25 + ((i * 23) % 55)}%`,
                  animation: `pulse ${0.8 + (i % 4) * 0.15}s ease-in-out infinite alternate`,
                  animationDelay: `${i * 0.06}s`,
                }}
              />
            ))}
          </div>
          <p className="text-sm text-lab-ink">Mixing tracks…</p>
          <p className="text-xs text-lab-muted">Blending vocals with instrumental</p>
        </div>
      </div>
    );
  }

  /* ── Mix button ────────────────────────────────────────────── */
  return (
    <div className="bg-white rounded-[10px] border-l-[3px] border-lab-green shadow-sm p-4">
      <p className="font-mono text-[11px] tracking-wide text-lab-green-dark mb-3">FINAL MIX</p>
      <div className="flex flex-col items-center gap-3 py-2">
        {!hasTracks && (
          <p className="text-xs text-lab-muted text-center">
            Generate music or vocals before mixing.
          </p>
        )}

        {error && <p className="text-sm text-lab-pink-dark text-center">{error}</p>}

        <button
          onClick={start}
          disabled={!hasTracks || status === "starting"}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-lab-green py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.01] hover:bg-lab-green-dark disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
        >
          <i className="ti ti-adjustments-horizontal" aria-hidden="true" />
          {status === "starting" ? "Starting…" : "Mix tracks"}
        </button>

        <p className="text-xs text-lab-muted/70 text-center">
          {hasMusic && hasVocals
            ? "Blends instrumental + vocals"
            : hasMusic
            ? "Will export your instrumental"
            : "Will export your vocal track"}
          {" · "}free
        </p>
      </div>
    </div>
  );
}