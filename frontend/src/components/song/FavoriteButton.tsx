"use client";

import { useState } from "react";

interface Props {
  songId: string;
  initialFavorited: boolean;
}

export default function FavoriteButton({ songId, initialFavorited }: Props) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [loading, setLoading] = useState(false);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault(); // don't navigate if inside a Link
    e.stopPropagation();
    if (loading) return;

    // Optimistic update
    setFavorited((f) => !f);
    setLoading(true);

    try {
      const res = await fetch(`/api/favorites/${songId}`, { method: "POST" });
      if (!res.ok) {
        // Revert on failure
        setFavorited((f) => !f);
      } else {
        const data = await res.json();
        setFavorited(data.favorited);
      }
    } catch {
      setFavorited((f) => !f);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
      className={`flex items-center justify-center rounded-full p-1.5 transition-all
        ${favorited
          ? "text-accent-pink"
          : "text-zinc-500 hover:text-zinc-300"
        }
        ${loading ? "opacity-50" : ""}
      `}
    >
      <svg
        viewBox="0 0 24 24"
        fill={favorited ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
        className="h-4 w-4 transition-transform hover:scale-110"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z"
        />
      </svg>
    </button>
  );
}
