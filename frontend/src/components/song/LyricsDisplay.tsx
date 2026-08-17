"use client";

import { motion } from "framer-motion";
import type { LyricsSection } from "@/lib/types";

/**
 * Renders structured lyrics with staggered fade-in animation.
 * Section labels are color-coded by type, matching the palette
 * used across the rest of the song page.
 */

const SECTION_COLORS: Record<string, string> = {
  chorus: "text-lab-pink-dark",
  hook: "text-lab-pink-dark",
  bridge: "text-lab-teal-dark",
  outro: "text-lab-muted",
  intro: "text-lab-muted",
  verse: "text-blue-700",
};

function getSectionClass(label: string): string {
  const key = label.toLowerCase().split(" ")[0];
  return SECTION_COLORS[key] ?? "text-blue-700";
}

interface Props {
  title: string;
  sections: LyricsSection[];
}

export default function LyricsDisplay({ title, sections }: Props) {
  return (
    <div className="w-full">
      {title && (
        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-serif text-3xl font-bold text-lab-ink mb-8"
        >
          {title}
        </motion.h2>
      )}

      <div className="space-y-8">
        {sections.map((section, sIdx) => (
          <motion.div
            key={sIdx}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sIdx * 0.08, duration: 0.4 }}
          >
            <p className={`font-mono text-xs uppercase tracking-widest mb-3 ${getSectionClass(section.label)}`}>
              {section.label}
            </p>
            <div className="space-y-1.5">
              {section.lines.map((line, lIdx) => (
                <p
                  key={lIdx}
                  className="text-lab-ink/90 text-base leading-relaxed"
                >
                  {line}
                </p>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}