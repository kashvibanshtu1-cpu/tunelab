"use client";

import { signIn } from "next-auth/react";
import { useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("That email and password combination didn't work.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-lab-bg px-6">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-black/5 shadow-sm p-8">
        <div className="flex items-center gap-2 mb-1">
          <Image
            src="/logo.png"
            alt="TuneLab"
            width={32}
            height={32}
            className="rounded-lg"
          />
          <h1 className="font-serif text-2xl font-bold text-lab-ink">Welcome back</h1>
        </div>
        <p className="mt-1 text-sm text-lab-muted">Log in to your sessions.</p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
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
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-lab-muted">
          New here?{" "}
          <Link href="/signup" className="text-lab-ink underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}