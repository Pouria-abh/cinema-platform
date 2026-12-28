"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Ticket } from "@/types/cinema";
import { useAuth } from "@/context/AuthContext";
import { Ticket as TicketIcon, Calendar, Clock, MapPin, XCircle } from "lucide-react";

export default function MyTicketsPage() {
  const { user, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTickets = () => {
    setLoading(true);
    api
      .getMyTickets()
      .then(setTickets)
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    loadTickets();
  }, [user, authLoading]);

  const handleCancel = async (id: number) => {
    try {
      await api.cancelTicket(id);
      loadTickets();
    } catch {
      // handled silently
    }
  };

  if (authLoading || loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-zinc-900" />;
  }

  if (!user) {
    return (
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
        <p className="text-zinc-300">برای مشاهده بلیط‌های خود ابتدا وارد حساب کاربری شوید.</p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white"
        >
          ورود به حساب
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">بلیط‌های من</h1>

      {tickets.length === 0 ? (
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-12 text-center text-zinc-400">
          هنوز بلیطی رزرو نکرده‌اید.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <Link
                    href={`/movies/${encodeURIComponent(t.movie_slug)}`}
                    className="text-lg font-bold text-white hover:text-rose-400"
                  >
                    {t.movie_title}
                  </Link>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-rose-400" />
                    {t.hall_name} — صندلی {t.seat_label} {t.is_vip ? "(VIP)" : ""}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-zinc-500">
                    کد رهگیری: {t.booking_code.slice(0, 8).toUpperCase()}
                  </p>
                </div>

                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    t.status === "confirmed"
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-zinc-800 text-zinc-500"
                  }`}
                >
                  {t.status_display}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-3 text-xs text-zinc-400">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {t.jalali_date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {t.time_str}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-semibold text-amber-400">
                    {t.final_price.toLocaleString("fa-IR")} تومان
                  </span>
                  {t.status === "confirmed" && (
                    <button
                      onClick={() => handleCancel(t.id)}
                      className="flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 text-rose-400 transition hover:bg-rose-500/10"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      لغو
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
