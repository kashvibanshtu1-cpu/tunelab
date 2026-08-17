"use client";

import { useVocalGeneration } from "@/lib/useVocalGeneration";
import WaveSurferPlayer from "./WaveSurferPlayer";

interface Props {
  songId: string;
  songTitle: string;
  initialStatus: string;
  initialVocalsUrl: string | null;
  hasLyrics: boolean;
}

export default function VocalsSection({
  songId,
  songTitle,
  initialStatus,
  initialVocalsUrl,
  hasLyrics,
}: Props) {
  const { status, vocalsUrl, error, start, isPolling } = useVocalGeneration(
    songId,
    initialStatus,
    initialVocalsUrl
  );

  if (status === "vocals_complete" && vocalsUrl) {
    return (
      <div className="space-y-3">
        <div className="bg-white rounded-[10px] border-l-[3px] border-lab-pink shadow-sm p-4">
          <p className="font-mono text-[11px] tracking-wide text-lab-pink-dark mb-3">VOCALS</p>
          <WaveSurferPlayer src={vocalsUrl} title={`${songTitle} — Vocals`} />
          <p className="mt-2 text-xs text-lab-muted text-center">
            Free tier · spoken vocals via Microsoft edge-tts
          </p>
        </div>
        <PremiumTeaser />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-[10px] border-l-[3px] border-lab-pink shadow-sm p-4">
        <p className="font-mono text-[11px] tracking-wide text-lab-pink-dark mb-3">VOCALS</p>

        {status === "generating_vocals" || isPolling ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="relative flex items-center justify-center h-10 w-10">
              <span className="absolute inline-flex h-full w-full rounded-full bg-lab-pink/25 animate-ping" />
              <i className="ti ti-microphone relative text-lab-pink-dark text-xl" aria-hidden="true" />
            </div>
            <p className="text-sm text-lab-ink">Synthesising vocals…</p>
            <p className="text-xs text-lab-muted">Usually takes 10–30 seconds</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2">
            {!hasLyrics && (
              <p className="text-xs text-lab-muted text-center">
                Generate lyrics first before adding vocals.
              </p>
            )}

            {error && (
              <p className="text-sm text-lab-pink-dark text-center">{error}</p>
            )}

            <button
              onClick={start}
              disabled={!hasLyrics || status === "starting"}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-lab-pink py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.01] hover:bg-lab-pink-dark disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
            >
              <i className="ti ti-microphone" aria-hidden="true" />
              {status === "starting" ? "Starting…" : "Generate vocals"}
            </button>

            <p className="text-xs text-lab-muted/70 text-center">
              Free · spoken vocals · no API key needed
            </p>
          </div>
        )}
      </div>

      <PremiumTeaser />
    </div>
  );
}

function PremiumTeaser() {
  return (
    <div className="bg-lab-ink rounded-[10px] p-4 relative overflow-hidden">
      <div className="absolute -top-3.5 -right-3.5 w-[70px] h-[70px] rounded-full bg-lab-amber opacity-15" />
      <div className="flex items-center gap-1.5 mb-3">
        <i className="ti ti-crown text-lab-amber text-[15px]" aria-hidden="true" />
        <div className="font-mono text-[11px] tracking-wide text-lab-amber">
          PREMIUM VOCALS
        </div>
      </div>
      <p className="text-sm text-[#E7E4F3] mb-1 leading-relaxed">
        Real singing, matched to melody and pitch.
      </p>
      <p className="text-xs text-[#9E97BE] mb-3.5">AI singing synthesis · studio quality</p>
      <button
        disabled
        className="w-full bg-lab-amber text-lab-amber-dark text-sm font-medium py-2.5 rounded-lg flex items-center justify-center gap-1.5 opacity-90 cursor-not-allowed"
      >
        <i className="ti ti-lock text-[13px]" aria-hidden="true" />
        Upgrade to Premium
      </button>
    </div>
  );
}