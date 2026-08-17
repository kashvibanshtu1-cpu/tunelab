"use client";

import { useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const carriedPrompt = searchParams.get("prompt") ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      setLoading(false);
      const body = await res.json().catch(() => null);
      setError(body?.detail ?? "Couldn't create your account.");
      return;
    }

    // auto-login after signup
    await signIn("credentials", { email, password, redirect: false });
    setLoading(false);

    // Carry their original song idea forward, if they had one
    const destination = carriedPrompt
      ? `/dashboard/generate?prompt=${encodeURIComponent(carriedPrompt)}`
      : "/dashboard";
    router.push(destination);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-lab-bg px-6">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-black/5 shadow-sm p-8">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-lab-teal">
            <i className="ti ti-flask text-white text-[13px]" aria-hidden="true" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-lab-ink">Create your account</h1>
        </div>
        <p className="mt-1 text-sm text-lab-muted">
          Start generating songs in seconds.
        </p>

        {carriedPrompt && (
          <div className="mt-4 rounded-lg border-l-[3px] border-lab-teal bg-lab-teal/10 px-3 py-2">
            <p className="text-[11px] font-mono tracking-wide text-lab-teal-dark mb-0.5">
              YOUR IDEA
            </p>
            <p className="text-sm text-lab-ink line-clamp-2">{carriedPrompt}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="text-xs text-lab-muted">
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 bg-lab-bg px-3 py-2 text-sm text-lab-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-lab-pink"
            />
          </div>
          <div>
            <label htmlFor="email" className="text-xs text-lab-muted">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 bg-lab-bg px-3 py-2 text-sm text-lab-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-lab-pink"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-xs text-lab-muted">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 bg-lab-bg px-3 py-2 text-sm text-lab-ink focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-lab-pink"
            />
          </div>

          {error && <p className="text-sm text-lab-pink-dark">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-lg bg-lab-ink py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-lab-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-lab-ink underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}