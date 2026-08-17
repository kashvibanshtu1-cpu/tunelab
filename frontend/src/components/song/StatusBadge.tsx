const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending:             { label: "Pending",            color: "text-lab-muted bg-black/5" },
  generating_lyrics:   { label: "Writing lyrics…",    color: "text-lab-coral-dark bg-lab-coral/15 animate-pulse" },
  lyrics_complete:     { label: "Lyrics ready",       color: "text-lab-green-dark bg-lab-green/15" },
  generating_music:    { label: "Composing music…",   color: "text-lab-teal-dark bg-lab-teal/15 animate-pulse" },
  music_complete:      { label: "Music ready",        color: "text-lab-green-dark bg-lab-green/15" },
  generating_vocals:   { label: "Recording vocals…",  color: "text-lab-pink-dark bg-lab-pink/15 animate-pulse" },
  vocals_complete:     { label: "Vocals ready",       color: "text-lab-green-dark bg-lab-green/15" },
  mixing:              { label: "Mixing…",            color: "text-lab-amber-dark bg-lab-amber/25 animate-pulse" },
  generating_art:      { label: "Creating artwork…",  color: "text-lab-coral-dark bg-lab-coral/15 animate-pulse" },
  complete:             { label: "Complete ✓",         color: "text-lab-green-dark bg-lab-green/20 font-semibold" },
  failed:               { label: "Failed",             color: "text-red-600 bg-red-100" },
};

export default function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_LABELS[status] ?? { label: status, color: "text-lab-muted bg-black/5" };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cfg.color}`}>
      {cfg.label}
    </span>
  );
}