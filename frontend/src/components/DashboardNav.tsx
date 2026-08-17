"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import clsx from "clsx";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Library" },
  { href: "/dashboard/generate", label: "New song" },
];

export default function DashboardNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Image
            src="/logo.png"
            alt="TuneLab"
            width={34}
            height={34}
            className="rounded-lg"
          />
          <span className="font-serif text-sm font-bold text-lab-ink">
            TuneLab
          </span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "rounded-lg px-3 py-1.5 text-sm transition-colors",
                pathname === item.href
                  ? "bg-lab-ink text-white"
                  : "text-lab-muted hover:text-lab-ink"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User */}
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-xs text-lab-muted sm:block">
            {session?.user?.email}
          </span>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="rounded-lg border border-black/10 px-3 py-1.5 text-xs text-lab-muted hover:text-lab-ink hover:border-black/20 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}