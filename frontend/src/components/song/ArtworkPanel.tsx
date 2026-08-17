"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useArtworkGeneration } from "@/lib/useArtworkGeneration";

interface Props {
  songId: string;
  songTitle: string;
  initialArtworkStatus: string | null;
  initialCoverUrl: string | null;
}

export default function ArtworkPanel({
  songId,
  songTitle,
  initialArtworkStatus,
  initialCoverUrl,
}: Props) {
  const { status, coverUrl, error, start, isPolling } = useArtworkGeneration(
    songId,
    initialArtworkStatus,
    initialCoverUrl
  );

  return (
    <div className="relative aspect-square w-full rounded-[10px] overflow-hidden border border-black/5 shadow-sm">
      <AnimatePresence mode="wait">
        {/* ── Generated artwork ── */}
        {status === "complete" && coverUrl ? (
          <motion.div
            key="artwork"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image
              src={coverUrl}
              alt={`${songTitle} album cover`}
              fill
              className="object-cover"
              sizes="300px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </motion.div>
        ) : status === "generating_art" || isPolling ? (
          /* ── Loading state ── */
          <motion.div
            key="loading"
            className="absolute inset-0 bg-lab-coral flex flex-col items-center justify-center gap-3"
          >
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="flex items-end gap-[3px] h-8">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-white/70"
                    style={{
                      height: `${30 + ((i * 29) % 60)}%`,
                      animation: `pulse ${0.7 + (i % 3) * 0.2}s ease-in-out infinite alternate`,
                      animationDelay: `${i * 0.08}s`,
                    }}
                  />
                ))}
              </div>
              <p className="text-xs text-white/90">Painting your cover…</p>
            </div>
          </motion.div>
        ) : (
          /* ── Placeholder / generate button ── */
          <motion.div
            key="placeholder"
            className="absolute inset-0 bg-lab-bg flex flex-col items-center justify-center gap-4 p-5"
          >
            <div className="relative z-10 flex flex-col items-center gap-3 w-full">
              {error && (
                <p className="text-xs text-lab-pink-dark text-center">{error}</p>
              )}
              <button
                onClick={start}
                disabled={status === "starting"}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-white hover:bg-lab-coral hover:text-white border border-lab-coral text-lab-coral-dark py-2 text-sm font-medium transition-colors disabled:opacity-50"
              >
                <i className="ti ti-palette" aria-hidden="true" />
                {status === "starting" ? "Starting…" : "Generate cover art"}
              </button>
              <p className="text-xs text-lab-muted text-center">
                Free · Stable Diffusion via Hugging Face
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}