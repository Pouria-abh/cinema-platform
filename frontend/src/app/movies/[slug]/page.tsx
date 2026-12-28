"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Movie, Seat, ShowTime, ShowTimeSeatsResponse } from "@/types/cinema";
import { useAuth } from "@/context/AuthContext";
import SeatMap from "@/components/SeatMap";
import {
  Calendar,
  Clock,
  MapPin,
  Star,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Film,
} from "lucide-react";

export default function MovieDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const slug = decodeURIComponent(String(params.slug || ""));

  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedShowtime, setSelectedShowtime] = useState<ShowTime | null>(null);
  const [seatsData, setSeatsData] = useState<ShowTimeSeatsResponse | null>(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!slug) return;
    api
      .getMovieDetail(slug)
      .then(setMovie)
      .catch(() => setMovie(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSelectShowtime = async (st: ShowTime) => {
    setSelectedShowtime(st);
    setSelectedSeatIds([]);
    setFeedback(null);
    try {
      const data = await api.getShowtimeSeats(st.id);
      setSeatsData(data);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "خطا در دریافت صندلی‌ها",
      });
    }
  };

  const toggleSeat = (seat: Seat) => {
    if (seat.is_booked) return;
    setSelectedSeatIds((prev) =>
      prev.includes(seat.id) ? prev.filter((id) => id !== seat.id) : [...prev, seat.id]
    );
  };

  const handleBook = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!selectedShowtime || selectedSeatIds.length === 0) return;

    setBookingLoading(true);
    setFeedback(null);
    try {
      const res = await api.bookTickets(selectedShowtime.id, selectedSeatIds);
      setFeedback({ type: "success", text: res.message });
      setSelectedSeatIds([]);
      const refreshed = await api.getShowtimeSeats(selectedShowtime.id);
      setSeatsData(refreshed);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "خطا در رزرو بلیط",
      });
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-zinc-900" />;
  }

  if (!movie) {
    return (
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-12 text-center text-zinc-400">
        فیلم مورد نظر پیدا نشد.
      </div>
    );
  }

  const totalPrice =
    seatsData && selectedSeatIds.length > 0
      ? selectedSeatIds.reduce((sum, id) => {
          const s = seatsData.seats.find((item) => item.id === id);
          return sum + seatsData.base_price + (s?.extra_charge || 0);
        }, 0)
      : 0;

  return (
    <div className="space-y-10">
      {/* Movie Overview */}
      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 md:grid-cols-3 md:p-8">
        <div className="overflow-hidden rounded-2xl bg-zinc-950">
          {movie.image_url ? (
            <img src={movie.image_url} alt={movie.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex aspect-[2/3] flex-col items-center justify-center gap-2 text-zinc-600">
              <Film className="h-12 w-12" />
              <span className="text-xs">{movie.title}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6 md:col-span-2">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {movie.genres.map((g) => (
                <span
                  key={g.id}
                  className="rounded-lg bg-rose-500/15 px-3 py-1 text-xs font-medium text-rose-300"
                >
                  {g.title}
                </span>
              ))}
              <span className="flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-400">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
                {movie.rating}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{movie.title}</h1>
            <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
              <span>کارگردان: <strong className="text-zinc-200">{movie.director || "-"}</strong></span>
              <span>مدت زمان: <strong className="text-zinc-200">{movie.duration_minutes} دقیقه</strong></span>
              <span>سال تولید: <strong className="text-zinc-200">{movie.release_year}</strong></span>
            </div>
            <p className="leading-8 text-zinc-300">{movie.short_description}</p>
          </div>

          {/* Showtimes */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-white">انتخاب سانس</h2>
            {!movie.showtimes || movie.showtimes.length === 0 ? (
              <p className="text-sm text-zinc-500">سانسی برای این فیلم ثبت نشده است.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {movie.showtimes.map((st) => {
                  const active = selectedShowtime?.id === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => handleSelectShowtime(st)}
                      className={`flex flex-col gap-2 rounded-2xl border p-4 text-right transition ${
                        active
                          ? "border-rose-500 bg-rose-500/10"
                          : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                      }`}
                    >
                      <div className="flex items-center justify-between text-sm font-semibold text-white">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-rose-400" />
                          {st.hall.name}
                        </span>
                        <span className="text-amber-400">
                          {st.price.toLocaleString("fa-IR")} تومان
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {st.jalali_date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {st.time_str} ({st.period})
                          </span>
                        </div>
                        <span className="text-emerald-400">{st.available_seats} صندلی آزاد</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Seat Selection */}
      {seatsData && (
        <section className="space-y-6 rounded-3xl border border-zinc-800/80 bg-zinc-900/50 p-6 md:p-8">
          <div>
            <h2 className="text-xl font-bold text-white">نقشه صندلی‌ها — {seatsData.hall_name}</h2>
            <p className="mt-1 text-xs text-zinc-400">
              {seatsData.jalali_date} | ساعت {seatsData.time_str} ({seatsData.period})
            </p>
          </div>

          <SeatMap
            seats={seatsData.seats}
            selectedSeatIds={selectedSeatIds}
            onToggleSeat={toggleSeat}
          />

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl p-4 text-sm ${
                feedback.type === "success"
                  ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border border-rose-500/30 bg-rose-500/10 text-rose-300"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-5">
            <div className="text-sm text-zinc-300">
              تعداد انتخاب‌شده:{" "}
              <strong className="text-white">{selectedSeatIds.length}</strong> | مبلغ قابل پرداخت:{" "}
              <strong className="text-amber-400">{totalPrice.toLocaleString("fa-IR")} تومان</strong>
            </div>

            <button
              disabled={selectedSeatIds.length === 0 || bookingLoading}
              onClick={handleBook}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Ticket className="h-4 w-4" />
              {bookingLoading ? "در حال ثبت رزرو..." : user ? "تایید و رزرو نهایی" : "ورود برای رزرو"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
