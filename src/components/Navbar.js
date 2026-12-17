import Link from "next/link";
import { getCurrentUser } from "@/lib/session";

import Image from "next/image";
export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080d1f]/90 text-white backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-2xl font-bold tracking-tight"
        >
         <Image
  src="/ideahub-logo.webp"
  alt="IdeaHub logo"
  width={40}
  height={40}
  className="rounded-xl object-contain"
/>
          Idea<span className="text-blue-400">Hub</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
          <Link href="/" className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
            Feed
          </Link>

          {user ? (
            <>
              <Link href="/propose" className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                Propose
              </Link>

              <Link href="/my-ideas" className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                My Ideas
              </Link>

              <Link href="/profile" className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                Profile
              </Link>

              {user.role === "admin" && (
                <Link href="/admin" className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                  Admin Dashboard
                </Link>
              )}

              <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-2 text-blue-300">
                @{user.username}
              </span>

            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10 hover:text-white">
                Login
              </Link>

              <Link href="/signup" className="rounded-lg bg-blue-600 px-4 py-2 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}