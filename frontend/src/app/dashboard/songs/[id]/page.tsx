import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { backendFetch } from "@/lib/api";
import type { Song } from "@/lib/types";
import LyricsDisplay from "@/components/song/LyricsDisplay";
import StatusBadge from "@/components/song/StatusBadge";
import MusicSection from "@/components/song/MusicSection";
import VocalsSection from "@/components/song/VocalsSection";
import MixSection from "@/components/song/MixSection";
import FavoriteButton from "@/components/song/FavoriteButton";
import DeleteSongButton from "@/components/song/DeleteSongButton";
import Link from "next/link";

interface PageProps {
  params: { id: string };
}

function parseSections(raw: string | null) {
  if (!raw) return [];
  const sections: { label: string; lines: string[] }[] = [];
  let current: { label: string; lines: string[] } | null = null;
  for (const line of raw.split("\n")) {
    const header = line.match(/^\[(.+)\]$/);
    if (header) {
      if (current) sections.push(current);
      current = { label: header[1], lines: [] };
    } else if (current && line.trim()) {
      current.lines.push(line);
    }
  }
  if (current) sections.push(current);
  return sections;
}

export default async function SongPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  const userId  = (session!.user as { id: string }).id;

  const [songRes, favoritesRes] = await Promise.all([
    backendFetch<Song>(`/songs/${params.id}`, { method: "GET", userId }),
    backendFetch<Song[]>("/favorites", { method: "GET", userId }),
  ]);

  if (!songRes.data) notFound();
  const song = songRes.data;

  const favoritedIds = new Set((favoritesRes.data ?? []).map((s) => s.id));
  const isFavorited  = favoritedIds.has(song.id);

  const sections  = parseSections(song.lyrics);
  const hasLyrics = sections.length > 0;
  const hasMusic  = !!song.audio_url;
  const hasVocals = !!song.vocals_url;

  const date = new Date(song.created_at).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric",
  });

  return (
    <div className="min-h-screen bg-lab-bg px-6 py-10 md:px-12">
      <div className="mx-auto max-w-6xl grid grid-cols-1 gap-10 lg:grid-cols-[1fr_300px]">

        {/* ── Main: lyrics ── */}
        <div>
          <div className="flex items-start gap-3 mb-8">
            <h1 className="font-serif text-3xl font-bold text-lab-ink flex-1">{song.title}</h1>
            <FavoriteButton songId={song.id} initialFavorited={isFavorited} />
          </div>

          {hasLyrics ? (
            <LyricsDisplay title="" sections={sections} />
          ) : (
            <div className="rounded-[10px] border border-black/5 bg-white p-10 text-center shadow-sm">
              <p className="text-lab-muted text-sm">Lyrics not yet generated.</p>
            </div>
          )}
        </div>

        {/* ── Sidebar ── */}
        <aside className="space-y-4">

          <MixSection
            songId={song.id}
            songTitle={song.title}
            initialStatus={song.status}
            initialMixedUrl={song.mixed_url}
            hasMusic={hasMusic}
            hasVocals={hasVocals}
          />

          <MusicSection
            songId={song.id}
            songTitle={song.title}
            initialStatus={song.status}
            initialAudioUrl={song.audio_url}
            hasLyrics={hasLyrics}
          />

          <VocalsSection
            songId={song.id}
            songTitle={song.title}
            initialStatus={song.status}
            initialVocalsUrl={song.vocals_url}
            hasLyrics={hasLyrics}
          />

          {/* Metadata */}
          <div className="bg-white rounded-[10px] border border-black/5 shadow-sm p-4 space-y-3.5">
            <div>
              <p className="font-mono text-[11px] tracking-wide text-lab-muted mb-1.5">STATUS</p>
              <StatusBadge status={song.status} />
            </div>
            {song.genre       && <MetaRow label="Genre"       value={song.genre} />}
            {song.mood        && <MetaRow label="Mood"        value={song.mood} />}
            {song.language    && <MetaRow label="Language"    value={song.language} />}
            {song.tempo       && <MetaRow label="Tempo"       value={song.tempo} />}
            {song.instruments && <MetaRow label="Instruments" value={song.instruments} />}
            {song.vocal_type  && <MetaRow label="Vocals"      value={song.vocal_type} />}
            {song.duration    && <MetaRow label="Duration"    value={`${song.duration}s`} />}
            <MetaRow label="Created" value={date} />
          </div>

          <Link
            href="/dashboard"
            className="block text-center text-sm text-lab-muted hover:text-lab-ink transition-colors"
          >
            ← Back to library
          </Link>

          <DeleteSongButton songId={song.id} />
        </aside>
      </div>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] text-lab-muted/70 uppercase tracking-wide">{label}</p>
      <p className="text-sm text-lab-ink mt-0.5">{value}</p>
    </div>
  );
}