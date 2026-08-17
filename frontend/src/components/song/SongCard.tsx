import Link from "next/link";
import Image from "next/image";
import type { Song } from "@/lib/types";
import StatusBadge from "./StatusBadge";

export default function SongCard({ song }: { song: Song }) {
  const date = new Date(song.created_at).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

  return (
    <Link
      href={`/dashboard/songs/${song.id}`}
      className="group block glass rounded-xl overflow-hidden hover:bg-white/[0.06] transition-colors"
    >
      {/* Artwork / placeholder */}
      <div className="relative h-44 w-full bg-bg-surface overflow-hidden">
        {song.cover_url ? (
          <Image
            src={song.cover_url}
            alt={song.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-melody opacity-40 flex items-end p-3">
            <span className="font-serif text-white text-sm drop-shadow line-clamp-2">
              {song.title}
            </span>
          </div>
        )}
        {/* Status overlay on image */}
        <div className="absolute top-2 right-2">
          <StatusBadge status={song.status} />
        </div>
      </div>

      <div className="p-4">
        <p className="font-medium text-white truncate">{song.title}</p>
        <p className="text-xs text-zinc-500 mt-0.5 truncate">{song.prompt}</p>
        <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600">
          {song.genre && <span>{song.genre}</span>}
          {song.genre && song.mood && <span>·</span>}
          {song.mood  && <span>{song.mood}</span>}
          <span className="ml-auto">{date}</span>
        </div>
      </div>
    </Link>
  );
}
