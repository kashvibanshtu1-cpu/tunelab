"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteSongButton({ songId }: { songId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    const res = await fetch(`/api/songs/${songId}`, { method: "DELETE" });
    if (res.ok || res.status === 204) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setLoading(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex gap-2">
        <button
          onClick={handleDelete}
          disabled={loading}
          className="flex-1 rounded-lg bg-red-500/20 border border-red-500/30 py-2 text-xs text-red-400 hover:bg-red-500/30 transition-colors disabled:opacity-50"
        >
          {loading ? "Deleting…" : "Yes, delete"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="flex-1 rounded-lg border border-white/10 py-2 text-xs text-zinc-400 hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="w-full rounded-lg border border-white/10 py-2 text-xs text-zinc-500 hover:text-red-400 hover:border-red-400/30 transition-colors"
    >
      Delete song
    </button>
  );
}
