"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Song } from "@/lib/types";
import StatusBadge from "@/components/song/StatusBadge";
import FavoriteButton from "@/components/song/FavoriteButton";

type Tab = "all" | "favorites";

interface Props {
  songs: Song[];
  favoritedIds: Set<string>;
}

export default function SongLibrary({ songs, favoritedIds }: Props) {
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState<string | null>(null);
  const [moodFilter, setMoodFilter] = useState<string | null>(null);

  const genres = useMemo(() => {
    const g = new Set(songs.map((s) => s.genre).filter(Boolean) as string[]);
    return Array.from(g).sort();
  }, [songs]);

  const moods = useMemo(() => {
    const m = new Set(songs.map((s) => s.mood).filter(Boolean) as string[]);
    return Array.from(m).sort();
  }, [songs]);

  const filtered = useMemo(() => {
    let list = songs;

    if (tab === "favorites") {
      list = list.filter((s) => favoritedIds.has(s.id));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.prompt.toLowerCase().includes(q) ||
          (s.genre?.toLowerCase().includes(q) ?? false)
      );
    }
    if (genreFilter) {
      list = list.filter((s) => s.genre === genreFilter);
    }
    if (moodFilter) {
      list = list.filter((s) => s.mood === moodFilter);
    }

    return list;
  }, [songs, tab, search, genreFilter, moodFilter, favoritedIds]);

  return (
    <div>
      {/* ── Tabs + search row ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-1 bg-white rounded-xl border border-black/5 shadow-sm p-1 w-fit">
          {(["all", "favorites"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors
                ${tab === t ? "bg-lab-ink text-white" : "text-lab-muted hover:text-lab-ink"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-lab-muted"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <circle cx="11" cy="11" r="8" />
            <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search songs…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-56 rounded-xl border border-black/10 bg-white pl-9 pr-4 py-2 text-sm text-lab-ink placeholder:text-lab-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-lab-pink"
          />
        </div>
      </div>

      {/* ── Filter chips ── */}
      {(genres.length > 0 || moods.length > 0) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {genres.map((g) => (
            <FilterChip
              key={g}
              label={g}
              active={genreFilter === g}
              onClick={() => setGenreFilter(genreFilter === g ? null : g)}
              variant="genre"
            />
          ))}
          {genres.length > 0 && moods.length > 0 && (
            <div className="w-px bg-black/10 mx-1" />
          )}
          {moods.map((m) => (
            <FilterChip
              key={m}
              label={m}
              active={moodFilter === m}
              onClick={() => setMoodFilter(moodFilter === m ? null : m)}
              variant="mood"
            />
          ))}
        </div>
      )}

      {/* ── Song grid ── */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((song) => (
            <SongLibraryCard
              key={song.id}
              song={song}
              isFavorited={favoritedIds.has(song.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState tab={tab} hasSearch={!!search} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SongLibraryCard({ song, isFavorited }: { song: Song; isFavorited: boolean }) {
  const date = new Date(song.created_at).toLocaleDateString("en-US", {
    month: "short", day: "numeric",
  });

  return (
    <div className="group bg-white rounded-xl border border-black/5 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Artwork */}
      <Link href={`/dashboard/songs/${song.id}`}>
        <div className="relative h-44 w-full bg-lab-bg overflow-hidden">
          {song.cover_url ? (
            <Image
              src={song.cover_url}
              alt={song.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, 33vw"
            />
          ) : (
            <div
              className="absolute inset-0 opacity-30"
              style={{ background: "linear-gradient(135deg, #F0997B, #D4537E)" }}
            />
          )}
          {/* Play icon overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="rounded-full bg-black/50 p-3 backdrop-blur-sm">
              <svg viewBox="0 0 24 24" fill="white" className="h-5 w-5 translate-x-0.5">
                <path d="M5 3l14 9-14 9V3z" />
              </svg>
            </div>
          </div>
          <div className="absolute top-2 right-2">
            <StatusBadge status={song.status} />
          </div>
        </div>
      </Link>

      {/* Info row */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/dashboard/songs/${song.id}`} className="min-w-0">
            <p className="font-medium text-lab-ink truncate hover:text-lab-pink-dark transition-colors">
              {song.title}
            </p>
            <p className="text-xs text-lab-muted mt-0.5 truncate">{song.prompt}</p>
          </Link>
          <FavoriteButton songId={song.id} initialFavorited={isFavorited} />
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-lab-muted/80">
          {song.genre && <span className="truncate">{song.genre}</span>}
          {song.genre && song.mood && <span>·</span>}
          {song.mood  && <span className="truncate">{song.mood}</span>}
          <span className="ml-auto shrink-0">{date}</span>
        </div>

        {/* Track availability pills */}
        <div className="mt-2 flex gap-1.5 flex-wrap">
          {song.mixed_url  && <TrackPill label="Mixed" color="green" />}
          {song.audio_url  && <TrackPill label="Music" color="teal" />}
          {song.vocals_url && <TrackPill label="Vocals" color="pink" />}
          {song.cover_url  && <TrackPill label="Art" color="coral" />}
        </div>
      </div>
    </div>
  );
}

function TrackPill({ label, color }: { label: string; color: string }) {
  const colors: Record<string, string> = {
    green: "bg-lab-green/15 text-lab-green-dark",
    teal:  "bg-lab-teal/15 text-lab-teal-dark",
    pink:  "bg-lab-pink/15 text-lab-pink-dark",
    coral: "bg-lab-coral/15 text-lab-coral-dark",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${colors[color]}`}>
      {label}
    </span>
  );
}

function FilterChip({
  label, active, onClick, variant = "genre",
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  variant?: "genre" | "mood";
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition-all
        ${active
          ? variant === "genre"
            ? "border-lab-teal bg-lab-teal/15 text-lab-teal-dark"
            : "border-lab-coral bg-lab-coral/15 text-lab-coral-dark"
          : "border-black/10 bg-white text-lab-muted hover:border-black/20 hover:text-lab-ink"
        }`}
    >
      {label}
    </button>
  );
}

function EmptyState({ tab, hasSearch }: { tab: Tab; hasSearch: boolean }) {
  if (hasSearch) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-lab-ink">No songs match your search.</p>
        <p className="text-sm text-lab-muted mt-1">Try a different keyword.</p>
      </div>
    );
  }

  if (tab === "favorites") {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <p className="text-2xl mb-2">♡</p>
        <p className="text-lab-ink">No favorites yet.</p>
        <p className="text-sm text-lab-muted mt-1">
          Tap the heart icon on any song to save it here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="font-serif text-2xl font-bold text-lab-ink">No songs yet</p>
      <p className="mt-2 text-sm text-lab-muted">
        Describe your first track and let TuneLab do the rest.
      </p>
      <Link
        href="/dashboard/generate"
        className="mt-6 rounded-xl bg-lab-pink px-6 py-2.5 text-sm font-semibold text-white hover:bg-lab-pink-dark hover:scale-[1.02] transition-all"
      >
        Generate your first song
      </Link>
    </div>
  );
}