import type { DashboardStats } from "@/lib/types";

interface Props {
  stats: DashboardStats;
}

const ACCENTS = ["teal", "pink", "coral", "green", "amber"] as const;

const borderClass: Record<(typeof ACCENTS)[number], string> = {
  teal: "border-lab-teal",
  pink: "border-lab-pink",
  coral: "border-lab-coral",
  green: "border-lab-green",
  amber: "border-lab-amber",
};

export default function StatsBar({ stats }: Props) {
  const items = [
    { label: "Songs created", value: stats.total_songs },
    { label: "Completed", value: stats.complete_songs },
    { label: "Favorites", value: stats.total_favorites },
    { label: "This week", value: stats.songs_this_week },
    ...(stats.top_genre
      ? [{ label: "Top genre", value: stats.top_genre }]
      : []),
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5 mb-8">
      {items.map((item, i) => {
        const accent = ACCENTS[i % ACCENTS.length];
        return (
          <div
            key={item.label}
            className={`bg-white rounded-xl border-l-[3px] ${borderClass[accent]} shadow-sm px-4 py-3`}
          >
            <p className="text-xl font-serif font-bold text-lab-ink">{item.value}</p>
            <p className="text-xs text-lab-muted mt-0.5">{item.label}</p>
          </div>
        );
      })}
    </div>
  );
}