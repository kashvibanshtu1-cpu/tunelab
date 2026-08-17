"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, FormEvent } from "react";
import HeroWaveform from "@/components/HeroWaveform";

const STEPS = [
  { time: "00:00", label: "Describe", detail: "Type a mood, genre, language.", accent: "teal" },
  { time: "00:08", label: "Lyrics", detail: "GPT writes verses & hooks.", accent: "coral" },
  { time: "00:19", label: "Instrumental", detail: "MusicGen scores the track.", accent: "teal" },
  { time: "00:34", label: "Vocals", detail: "AI singer performs it.", accent: "pink" },
  { time: "00:47", label: "Master", detail: "Mixed, mastered, artwork done.", accent: "green" },
] as const;

const accentText: Record<string, string> = {
  teal: "text-lab-teal-dark",
  pink: "text-lab-pink-dark",
  green: "text-lab-green-dark",
  coral: "text-lab-coral-dark",
};

const accentBorder: Record<string, string> = {
  teal: "border-lab-teal",
  pink: "border-lab-pink",
  green: "border-lab-green",
  coral: "border-lab-coral",
};

export default function LandingPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // Generating a song requires an account — send them to sign up,
    // carrying their idea along so it isn't lost.
    const query = prompt.trim() ? `?prompt=${encodeURIComponent(prompt.trim())}` : "";
    router.push(`/signup${query}`);
  }

  return (
    <main className="relative overflow-hidden bg-lab-bg min-h-screen">
      <nav className="relative z-10 flex items-center justify-end px-6 py-6 md:px-12">
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm text-lab-muted hover:text-lab-ink transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-lab-ink px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            Start writing
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 px-6 pt-6 pb-24 md:px-12 md:pt-8">
        <div className="mx-auto max-w-5xl">
          <Image
            src="/logo.png"
            alt="TuneLab"
            width={110}
            height={110}
            className="rounded-2xl shadow-sm mb-4"
          />
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-lab-pink-dark">
            session 001 · new track
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl font-bold leading-[1.1] text-lab-ink md:text-7xl">
            Say the song.
            <br />
            <span className="text-lab-teal-dark">Hear it in a minute.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-lab-muted">
            Describe a feeling, a genre, a language — TuneLab writes the
            lyrics, scores the instrumental, performs the vocals, and hands
            you a finished, downloadable track.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 flex max-w-xl flex-col gap-3 rounded-2xl border border-black/5 bg-white p-2 shadow-sm sm:flex-row"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="An emotional pop song about chasing dreams, in English"
              className="flex-1 bg-transparent px-4 py-3 text-sm text-lab-ink placeholder:text-lab-muted/60 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-lab-pink px-6 py-3 text-sm font-semibold text-white transition-transform hover:scale-[1.02] hover:bg-lab-pink-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-lab-ink"
            >
              Generate
            </button>
          </form>
          <p className="mt-2 max-w-xl text-xs text-lab-muted/70">
            You'll create a free account to bring it to life — takes about 10 seconds.
          </p>

          <HeroWaveform />
        </div>
      </section>

      {/* Session timeline */}
      <section className="relative z-10 border-t border-black/5 px-6 py-20 md:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-lab-muted">
            the pipeline
          </p>
          <div className="mt-8 grid gap-3 md:grid-cols-5">
            {STEPS.map((step) => (
              <div
                key={step.time}
                className={`group relative bg-white rounded-[10px] border-l-[3px] ${accentBorder[step.accent]} p-5 shadow-sm transition-transform hover:-translate-y-0.5`}
              >
                <span className={`font-mono text-xs ${accentText[step.accent]}`}>
                  {step.time}
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold text-lab-ink">
                  {step.label}
                </h3>
                <p className="mt-1 text-sm text-lab-muted">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-black/5 px-6 py-10 text-center text-xs text-lab-muted md:px-12">
        TuneLab — every track is generated, every credit is yours.
      </footer>
    </main>
  );
}