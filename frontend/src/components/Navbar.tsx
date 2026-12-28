"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Clapperboard, Ticket, LogOut, User as UserIcon, LogIn } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition ${
      pathname === href ? "text-rose-400" : "text-zinc-300 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 text-xl font-extrabold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-lg shadow-rose-500/25">
              <Clapperboard className="h-5 w-5" />
            </span>
            <span>سینما پلاس</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/" className={navLinkClass("/")}>
              صفحه اصلی
            </Link>
            <Link href="/movies" className={navLinkClass("/movies")}>
              فیلم‌ها و سانس‌ها
            </Link>
            {user && (
              <Link href="/my-tickets" className={`flex items-center gap-1.5 ${navLinkClass("/my-tickets")}`}>
                <Ticket className="h-4 w-4" />
                بلیط‌های من
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href="/my-tickets"
                className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-200 transition hover:border-zinc-700"
              >
                <UserIcon className="h-4 w-4 text-rose-400" />
                <span>{user.first_name || user.username}</span>
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">خروج</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                <LogIn className="h-4 w-4" />
                ورود
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
              >
                ثبت‌نام
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
