"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import {
  Clapperboard,
  Ticket,
  LogOut,
  User as UserIcon,
  LogIn,
  LayoutDashboard,
} from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navLinkClass = (href: string) =>
    `text-sm font-medium transition ${
      pathname === href || (href !== "/" && pathname.startsWith(href))
        ? "text-accent-text font-semibold"
        : "text-ink2 hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-6 lg:gap-8">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-extrabold text-ink sm:text-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-fg shadow-md">
              <Clapperboard className="h-5 w-5" />
            </span>
            <span>سینما پلاس</span>
          </Link>

          <nav className="hidden items-center gap-5 md:flex">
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
            {user?.is_staff && (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                  pathname.startsWith("/admin")
                    ? "bg-accent text-accent-fg"
                    : "bg-accent-soft text-accent-text hover:bg-accent hover:text-accent-fg"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                پنل مدیریت
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />

          {user ? (
            <>
              <Link
                href="/my-tickets"
                className="flex items-center gap-2 rounded-xl border border-line bg-surface2 px-3 py-2 text-xs font-medium text-ink transition hover:border-accent sm:text-sm"
              >
                <UserIcon className="h-4 w-4 text-accent-text" />
                <span className="max-w-[90px] truncate">{user.first_name || user.username}</span>
              </Link>
              <button
                onClick={logout}
                title="خروج"
                className="flex items-center gap-1.5 rounded-xl border border-line bg-surface2 px-2.5 py-2 text-xs font-medium text-muted transition hover:border-rose-500/50 hover:text-rose-500 sm:text-sm"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">خروج</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-ink2 transition hover:text-ink sm:text-sm"
              >
                <LogIn className="h-4 w-4" />
                ورود
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-fg shadow-md transition hover:bg-accent-hover sm:text-sm"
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
