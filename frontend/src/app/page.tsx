"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Movie } from "@/types/cinema";
import MovieCard from "@/components/MovieCard";
import { Sparkles, ArrowLeft, ShieldCheck, Zap, Armchair } from "lucide-react";

export default function HomePage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getMovies()
      .then(setMovies)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 shadow-sm sm:p-14">
        <div className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-3.5 py-1 text-xs font-semibold text-accent-text">
            <Sparkles className="h-3.5 w-3.5" />
            نسل جدید سامانه رزرو آنلاین بلیط سینما
          </div>
          <h1 className="text-3xl font-extrabold leading-tight text-ink sm:text-5xl">
            سینما رفتن رو از همین‌جا
            <span className="text-accent-text"> لذت‌بخش شروع کن</span>
          </h1>
          <p className="text-sm leading-7 text-ink2 sm:text-base">
            انتخاب سانس، مشاهده زنده نقشه سالن، رزرو صندلی‌های عادی و VIP و مدیریت کامل بلیط‌ها در یک محیط سریع، خوانا و مدرن.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/movies"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-fg shadow-md transition hover:bg-accent-hover"
            >
              مشاهده فیلم‌های در حال اکران
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <Armchair className="h-6 w-6 text-accent-text" />
          <h3 className="mt-3 font-bold text-ink">انتخاب زنده صندلی</h3>
          <p className="mt-1 text-xs leading-6 text-ink2">
            چیدمان دقیق ردیف‌ها و تفکیک صندلی‌های عادی و VIP با وضعیت لحظه‌ای.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <Zap className="h-6 w-6 text-amber-500" />
          <h3 className="mt-3 font-bold text-ink">تم چندرنگی و دارک/لایت</h3>
          <p className="mt-1 text-xs leading-6 text-ink2">
            چهار تم رنگی اختصاصی (اقیانوسی، گرافیت، سبز و یاقوتی) با خوانایی بالا.
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <ShieldCheck className="h-6 w-6 text-emerald-500" />
          <h3 className="mt-3 font-bold text-ink">رزرو ایمن و ضد تداخل</h3>
          <p className="mt-1 text-xs leading-6 text-ink2">
            قفل تراکنشی در دیتابیس برای جلوگیری از رزرو هم‌زمان یک صندلی.
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-ink">در حال اکران</h2>
            <p className="mt-1 text-sm text-muted">جدیدترین فیلم‌های روی پرده</p>
          </div>
          <Link href="/movies" className="text-sm font-semibold text-accent-text hover:underline">
            مشاهده همه ←
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-2xl bg-surface2" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-500">
            خطا در دریافت اطلاعات از سرور: {error}
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
