"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SongFormValues } from "@/lib/types";

const GENRES = ["Pop", "Rock", "Hip-Hop", "R&B", "Jazz", "Classical", "Electronic", "Folk", "Country", "Metal", "Reggae", "Indie"];
const MOODS = ["Happy", "Sad", "Energetic", "Calm", "Romantic", "Angry", "Nostalgic", "Mysterious", "Hopeful", "Dark"];
const LANGUAGES = ["English", "Spanish", "French", "Portuguese", "Hindi", "Japanese", "Korean", "German", "Italian", "Arabic"];
const VOCAL_TYPES = ["Male", "Female", "Duet", "Choir", "No vocals (instrumental)"];
const TEMPOS = ["Very slow (< 60 BPM)", "Slow (60–80 BPM)", "Medium (80–110 BPM)", "Upbeat (110–140 BPM)", "Fast (> 140 BPM)"];

interface Props {
  onSuccess?: (songId: string) => void;
  /** Pre-fills the prompt textarea — e.g. an idea carried over from signup */
  initialPrompt?: string;
}

export default function SongForm({ onSuccess, initialPrompt = "" }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<SongFormValues>({
    prompt: initialPrompt,
    genre: "Pop",
    mood: "Happy",
    language: "English",
    duration: "180",
    tempo: "Medium (80–110 BPM)",
    instruments: "",
    vocal_type: "Female",
  });
  const [step, setStep] = useState<"idle" | "creating" | "generating" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  function set(field: keyof SongFormValues, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit() {
    if (!form.prompt.trim()) return;

    setError(null);
    setStep("creating");

    // Step 1: create song record
    const createRes = await fetch("/api/songs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: form.prompt,
        genre: form.genre || null,
        mood: form.mood || null,
        language: form.language || null,
        duration: form.duration ? parseInt(form.duration, 10) : null,
        tempo: form.tempo || null,
        instruments: form.instruments || null,
        vocal_type: form.vocal_type || null,
      }),
    });

    if (!createRes.ok) {
      const body = await createRes.json().catch(() => null);
      setError(typeof body?.error === 'string' ? body?.error : "Could not start generation.");
      setStep("error");
      return;
    }

    const song = await createRes.json();

    // Step 2: generate lyrics
    setStep("generating");
    const lyricsRes = await fetch(`/api/songs/${song.id}/generate-lyrics`, {
      method: "POST",
    });

    if (!lyricsRes.ok) {
      const body = await lyricsRes.json().catch(() => null);
      setError(typeof body?.error === 'string' ? body?.error : "Lyrics generation failed.");
      setStep("error");
      return;
    }

    setStep("done");
    if (onSuccess) {
      onSuccess(song.id);
    } else {
      router.push(`/dashboard/songs/${song.id}`);
    }
  }

  const busy = step === "creating" || step === "generating";

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Main prompt */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-lab-ink mb-2">
          Describe your song <span className="text-lab-pink-dark">*</span>
        </label>
        <textarea
          rows={3}
          placeholder="An emotional pop song about chasing dreams, in English. Melancholic but hopeful, with a powerful chorus."
          value={form.prompt}
          onChange={(e) => set("prompt", e.target.value)}
          disabled={busy}
          className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-lab-ink placeholder:text-lab-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-lab-pink resize-none disabled:opacity-50"
        />
      </div>

      {/* Grid of creative parameters */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SelectField label="Genre" value={form.genre} onChange={(v) => set("genre", v)} options={GENRES} disabled={busy} />
        <SelectField label="Mood" value={form.mood} onChange={(v) => set("mood", v)} options={MOODS} disabled={busy} />
        <SelectField label="Language" value={form.language} onChange={(v) => set("language", v)} options={LANGUAGES} disabled={busy} />
        <SelectField label="Tempo" value={form.tempo} onChange={(v) => set("tempo", v)} options={TEMPOS} disabled={busy} />
        <SelectField label="Vocals" value={form.vocal_type} onChange={(v) => set("vocal_type", v)} options={VOCAL_TYPES} disabled={busy} />
        <div>
          <label className="block text-xs text-lab-muted mb-1">Duration (seconds)</label>
          <input
            type="number"
            min={30}
            max={600}
            value={form.duration}
            onChange={(e) => set("duration", e.target.value)}
            disabled={busy}
            className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-lab-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lab-pink disabled:opacity-50"
          />
        </div>
      </div>

      {/* Instruments */}
      <div className="mt-4">
        <label className="block text-xs text-lab-muted mb-1">Instruments (optional)</label>
        <input
          type="text"
          placeholder="e.g. piano, strings, soft drums"
          value={form.instruments}
          onChange={(e) => set("instruments", e.target.value)}
          disabled={busy}
          className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-lab-ink placeholder:text-lab-muted/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-lab-pink disabled:opacity-50"
        />
      </div>

      {/* Status + errors */}
      {error && (
        <p className="mt-4 rounded-lg bg-lab-pink/10 border border-lab-pink/30 px-4 py-3 text-sm text-lab-pink-dark">
          {error}
        </p>
      )}

      <GenerationStatus step={step} />

      <button
        onClick={handleSubmit}
        disabled={busy || !form.prompt.trim()}
        className="mt-6 w-full rounded-xl bg-lab-pink py-3 text-sm font-semibold text-white transition-all hover:scale-[1.01] hover:bg-lab-pink-dark disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
      >
        {busy ? "Generating…" : "Generate song"}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SelectField({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  disabled: boolean;
}) {
  return (
    <div>
      <label className="block text-xs text-lab-muted mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-lab-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-lab-pink disabled:opacity-50"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

type GenStep = "idle" | "creating" | "generating" | "done" | "error";

const STEPS: { key: GenStep[]; label: string }[] = [
  { key: ["creating", "generating", "done"], label: "Create song" },
  { key: ["generating", "done"], label: "Generate lyrics" },
];

function GenerationStatus({ step }: { step: GenStep }) {
  if (step === "idle") return null;

  return (
    <div className="mt-5 space-y-2">
      {STEPS.map((s, i) => {
        const active = s.key.includes(step);
        const current =
          (step === "creating" && i === 0) ||
          (step === "generating" && i === 1);

        return (
          <div key={i} className="flex items-center gap-3">
            <span
              className={`h-2 w-2 rounded-full transition-colors ${
                active ? "bg-lab-pink" : "bg-black/15"
              } ${current ? "animate-pulse" : ""}`}
            />
            <span className={`text-xs ${active ? "text-lab-ink" : "text-lab-muted"}`}>
              {s.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}