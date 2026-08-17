import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { backendFetch } from "@/lib/api";
import type { Song, DashboardStats } from "@/lib/types";
import StatsBar from "@/components/dashboard/StatsBar";
import SongLibrary from "@/components/dashboard/SongLibrary";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session!.user as { id: string }).id;

  // Fetch songs, favorites, and stats in parallel
  const [songsRes, favoritesRes, statsRes] = await Promise.all([
    backendFetch<Song[]>("/songs", { method: "GET", userId }),
    backendFetch<Song[]>("/favorites", { method: "GET", userId }),
    backendFetch<DashboardStats>("/dashboard/stats", { method: "GET", userId }),
  ]);

  const songs     = songsRes.data ?? [];
  const favorites = favoritesRes.data ?? [];
  const stats     = statsRes.data;

  const favoritedIds = new Set(favorites.map((s) => s.id));

  return (
    <div>
      {/* Header row */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-3xl font-bold text-lab-ink">Your Library</h1>
        <Link
          href="/dashboard/generate"
          className="rounded-xl bg-lab-pink px-4 py-2 text-sm font-semibold text-white hover:bg-lab-pink-dark hover:scale-[1.02] transition-all"
        >
          + New song
        </Link>
      </div>

      {/* Stats */}
      {stats && songs.length > 0 && <StatsBar stats={stats} />}

      {/* Interactive library */}
      <SongLibrary songs={songs} favoritedIds={favoritedIds} />
    </div>
  );
}