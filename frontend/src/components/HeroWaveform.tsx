"use client";

import { motion } from "framer-motion";

/**
 * A generative waveform strip used as the hero's signature element —
 * each bar animates independently, evoking a live audio render in
 * progress without needing an actual audio file.
 */
export default function HeroWaveform() {
  const bars = Array.from({ length: 64 });

  return (
    <div className="mt-14 flex h-16 items-end gap-[3px]" aria-hidden>
      {bars.map((_, i) => {
        const base = 8 + ((i * 37) % 48);
        return (
          <motion.span
            key={i}
            className="w-1 flex-1 rounded-full bg-gradient-melody"
            initial={{ height: base * 0.3 }}
            animate={{ height: [base * 0.3, base, base * 0.4, base * 0.8] }}
            transition={{
              duration: 1.6 + (i % 5) * 0.15,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
              delay: (i % 8) * 0.05,
            }}
          />
        );
      })}
    </div>
  );
}
