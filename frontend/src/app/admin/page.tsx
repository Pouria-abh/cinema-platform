"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  AdminShowTime,
  AdminStats,
  AdminTicket,
  AdminUser,
  CinemaHall,
  Genre,
  Movie,
} from "@/types/cinema";
import {
  LayoutDashboard,
  Film,
  CalendarClock,
  Tag,
  Ticket,
  Users,
  TrendingUp,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  RefreshCw,
  Building2,
} from "lucide-react";

type AdminTab = "dashboard" | "movies" | "showtimes" | "genres" | "tickets" | "users";

export default function AdminPanelPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  // Data states
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [halls, setHalls] = useState<CinemaHall[]>([]);
  const [showtimes, setShowtimes] = useState<AdminShowTime[]>([]);
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [ticketFilter, setTicketFilter] = useState<string>("");

  // Forms
  const [movieForm, setMovieForm] = useState({
    title: "",
    director: "",
    duration_minutes: 110,
    release_year: 1404,
    rating: "8.0",
    poster_url: "",
    short_description: "",
    genre_ids: [] as number[],
    is_active: true,
  });

  const [genreTitle, setGenreTitle] = useState("");

  const [hallForm, setHallForm] = useState({
    name: "",
    rows: 5,
    seats_per_row: 8,
  });

  const [showtimeForm, setShowtimeForm] = useState({
    movie: 0,
    hall: 0,
    start_time: "",
    price: 120000,
  });

  const notify = (type: "ok" | "err", msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [st, mv, gn, hl, sh, tk, us] = await Promise.all([
        api.admin.getStats(),
        api.admin.getMovies(),
        api.admin.getGenres(),
        api.admin.getHalls(),
        api.admin.getShowtimes(),
        api.admin.getTickets(ticketFilter || undefined),
        api.admin.getUsers(),
      ]);
      setStats(st);
      setMovies(mv);
      setGenres(gn);
      setHalls(hl);
      setShowtimes(sh);
      setTickets(tk);
      setUsers(us);
      if (mv.length > 0 && showtimeForm.movie === 0) {
        setShowtimeForm((f) => ({ ...f, movie: mv[0].id }));
      }
      if (hl.length > 0 && showtimeForm.hall === 0) {
        setShowtimeForm((f) => ({ ...f, hall: hl[0].id }));
      }
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در بارگذاری اطلاعات پنل");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user?.is_staff) {
      loadAll();
    } else if (!authLoading) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  useEffect(() => {
    if (user?.is_staff && tab === "tickets") {
      api.admin.getTickets(ticketFilter || undefined).then(setTickets).catch(() => {});
    }
  }, [ticketFilter, tab, user]);

  if (authLoading || loading) {
    return <div className="h-96 animate-pulse rounded-3xl bg-surface2" />;
  }

  if (!user || !user.is_staff) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-line bg-surface p-10 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
        <h1 className="mt-4 text-xl font-bold text-ink">دسترسی محدود به مدیران</h1>
        <p className="mt-2 text-sm text-muted">
          برای مشاهده پنل مدیریت باید با حساب ادمین (Superuser / Staff) وارد شوید.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-accent px-6 py-2.5 text-sm font-semibold text-accent-fg"
        >
          ورود به حساب
        </Link>
      </div>
    );
  }

  // Handlers
  const handleAddMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.admin.createMovie({
        ...movieForm,
        poster_url: movieForm.poster_url.trim() || null,
      });
      setMovieForm({
        title: "",
        director: "",
        duration_minutes: 110,
        release_year: 1404,
        rating: "8.0",
        poster_url: "",
        short_description: "",
        genre_ids: [],
        is_active: true,
      });
      notify("ok", "فیلم جدید با موفقیت اضافه شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در افزودن فیلم");
    }
  };

  const handleToggleMovieActive = async (m: Movie) => {
    try {
      await api.admin.updateMovie(m.id, { is_active: !m.is_active });
      notify("ok", "وضعیت فیلم به‌روزرسانی شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در تغییر وضعیت");
    }
  };

  const handleDeleteMovie = async (id: number) => {
    if (!confirm("آیا از حذف این فیلم و سانس‌های آن مطمئن هستید؟")) return;
    try {
      await api.admin.deleteMovie(id);
      notify("ok", "فیلم حذف شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در حذف فیلم");
    }
  };

  const handleAddGenre = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genreTitle.trim()) return;
    try {
      await api.admin.createGenre({ title: genreTitle.trim() });
      setGenreTitle("");
      notify("ok", "ژانر جدید ثبت شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در ثبت ژانر");
    }
  };

  const handleDeleteGenre = async (id: number) => {
    try {
      await api.admin.deleteGenre(id);
      notify("ok", "ژانر حذف شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در حذف ژانر");
    }
  };

  const handleAddHall = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.admin.createHall(hallForm);
      setHallForm({ name: "", rows: 5, seats_per_row: 8 });
      notify("ok", "سالن جدید اضافه شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در افزودن سالن");
    }
  };

  const handleAddShowtime = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.admin.createShowtime(showtimeForm);
      setShowtimeForm((f) => ({ ...f, start_time: "" }));
      notify("ok", "سانس جدید ایجاد شد و صندلی‌ها به صورت خودکار ساخته شدند.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در ثبت سانس");
    }
  };

  const handleDeleteShowtime = async (id: number) => {
    try {
      await api.admin.deleteShowtime(id);
      notify("ok", "سانس حذف شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در حذف سانس");
    }
  };

  const handleCancelTicket = async (id: number) => {
    try {
      await api.admin.cancelTicket(id);
      notify("ok", "بلیط لغو شد و صندلی آزاد گردید.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در لغو بلیط");
    }
  };

  const handleToggleUser = async (u: AdminUser, field: "is_staff" | "is_active") => {
    try {
      await api.admin.updateUser(u.id, { [field]: !u[field] });
      notify("ok", "اطلاعات کاربر به‌روزرسانی شد.");
      loadAll();
    } catch (err: unknown) {
      notify("err", err instanceof Error ? err.message : "خطا در ویرایش کاربر");
    }
  };

  const maxMovieRev = Math.max(
    ...(stats?.revenue_by_movie.map((x) => x.revenue) || [1]),
    1
  );

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "داشبورد و گزارش‌ها", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "movies", label: "مدیریت فیلم‌ها", icon: <Film className="h-4 w-4" /> },
    { id: "showtimes", label: "سانس‌ها و سالن‌ها", icon: <CalendarClock className="h-4 w-4" /> },
    { id: "genres", label: "ژانرها", icon: <Tag className="h-4 w-4" /> },
    { id: "tickets", label: "بلیط‌ها و رزروها", icon: <Ticket className="h-4 w-4" /> },
    { id: "users", label: "کاربران", icon: <Users className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">پنل مدیریت سینما پلاس</h1>
          <p className="mt-1 text-xs text-muted sm:text-sm">
            مدیریت کامل فیلم‌ها، سانس‌ها، سالن‌ها، کاربران و گزارش‌های فروش
          </p>
        </div>
        <button
          onClick={loadAll}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink2 transition hover:border-accent hover:text-accent-text"
        >
          <RefreshCw className="h-4 w-4" />
          بروزرسانی داده‌ها
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`flex items-center gap-2 rounded-2xl border p-4 text-sm font-medium ${
            toast.type === "ok"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
              : "border-rose-500/40 bg-rose-500/10 text-rose-500"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
              tab === item.id
                ? "bg-accent text-accent-fg shadow-md"
                : "text-ink2 hover:bg-surface2 hover:text-ink"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* ==================== TAB 1: DASHBOARD & REPORTS ==================== */}
      {tab === "dashboard" && stats && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>درآمد کل تاییدشده</span>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {stats.total_revenue.toLocaleString("fa-IR")}{" "}
                <span className="text-xs font-normal text-muted">تومان</span>
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>بلیط‌های فروخته‌شده</span>
                <Ticket className="h-4 w-4 text-accent-text" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {stats.confirmed_tickets.toLocaleString("fa-IR")}
              </p>
              <p className="mt-1 text-xs text-muted">لغو شده: {stats.cancelled_tickets}</p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>نرخ اشغال سالن‌ها</span>
                <Building2 className="h-4 w-4 text-amber-500" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">{stats.occupancy_rate}%</p>
              <p className="mt-1 text-xs text-muted">
                {stats.total_halls} سالن | {stats.total_showtimes} سانس
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>فیلم‌های فعال / کاربران</span>
                <Users className="h-4 w-4 text-accent-text" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {stats.active_movies}{" "}
                <span className="text-sm font-normal text-muted">فیلم</span> / {stats.total_users}{" "}
                <span className="text-sm font-normal text-muted">کاربر</span>
              </p>
            </div>
          </div>

          {/* Revenue by Movie Chart */}
          <div className="rounded-3xl border border-line bg-surface p-6">
            <h2 className="text-lg font-bold text-ink">گزارش فروش به تفکیک فیلم</h2>
            <p className="mt-1 text-xs text-muted">مقایسه درآمد و تعداد بلیط فیلم‌های برتر</p>

            <div className="mt-6 space-y-4">
              {stats.revenue_by_movie.map((item) => {
                const pct = Math.round((item.revenue / maxMovieRev) * 100);
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-ink">{item.title}</span>
                      <span className="text-ink2">
                        {item.revenue.toLocaleString("fa-IR")} تومان ({item.tickets_count} بلیط)
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-surface2">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${Math.max(pct, 2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Tickets */}
          <div className="rounded-3xl border border-line bg-surface p-6">
            <h2 className="mb-4 text-lg font-bold text-ink">آخرین رزروهای ثبت‌شده</h2>
            {stats.recent_tickets.length === 0 ? (
              <p className="text-sm text-muted">هنوز رزروی ثبت نشده است.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-line text-muted">
                      <th className="pb-3 font-medium">کاربر</th>
                      <th className="pb-3 font-medium">فیلم</th>
                      <th className="pb-3 font-medium">سالن / صندلی</th>
                      <th className="pb-3 font-medium">زمان سانس</th>
                      <th className="pb-3 font-medium">مبلغ</th>
                      <th className="pb-3 font-medium">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {stats.recent_tickets.map((t) => (
                      <tr key={t.id} className="text-ink2">
                        <td className="py-3 font-medium text-ink">{t.user_full_name}</td>
                        <td className="py-3">{t.movie_title}</td>
                        <td className="py-3">
                          {t.hall_name} — {t.seat_label}
                        </td>
                        <td className="py-3">
                          {t.jalali_date} ({t.time_str})
                        </td>
                        <td className="py-3 font-semibold text-amber-500">
                          {t.final_price.toLocaleString("fa-IR")} تومان
                        </td>
                        <td className="py-3">
                          <span
                            className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${
                              t.status === "confirmed"
                                ? "bg-emerald-500/15 text-emerald-500"
                                : "bg-surface2 text-muted"
                            }`}
                          >
                            {t.status_display}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: MOVIES ==================== */}
      {tab === "movies" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Add Movie Form */}
          <form
            onSubmit={handleAddMovie}
            className="space-y-4 rounded-3xl border border-line bg-surface p-6"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
              <Plus className="h-5 w-5 text-accent-text" />
              افزودن فیلم جدید
            </h2>

            <input
              type="text"
              required
              placeholder="نام فیلم *"
              value={movieForm.title}
              onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
              className="w-full rounded-xl border border-line bg-inputbg px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
            <input
              type="text"
              placeholder="کارگردان"
              value={movieForm.director}
              onChange={(e) => setMovieForm({ ...movieForm, director: e.target.value })}
              className="w-full rounded-xl border border-line bg-inputbg px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="دقیقه"
                value={movieForm.duration_minutes}
                onChange={(e) =>
                  setMovieForm({ ...movieForm, duration_minutes: Number(e.target.value) })
                }
                className="rounded-xl border border-line bg-inputbg px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              />
              <input
                type="number"
                placeholder="سال"
                value={movieForm.release_year}
                onChange={(e) =>
                  setMovieForm({ ...movieForm, release_year: Number(e.target.value) })
                }
                className="rounded-xl border border-line bg-inputbg px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              />
              <input
                type="text"
                placeholder="امتیاز"
                value={movieForm.rating}
                onChange={(e) => setMovieForm({ ...movieForm, rating: e.target.value })}
                className="rounded-xl border border-line bg-inputbg px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
            <input
              type="url"
              placeholder="لینک تصویر پوستر (اختیاری)"
              value={movieForm.poster_url}
              onChange={(e) => setMovieForm({ ...movieForm, poster_url: e.target.value })}
              className="w-full rounded-xl border border-line bg-inputbg px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
            <textarea
              rows={3}
              placeholder="خلاصه داستان..."
              value={movieForm.short_description}
              onChange={(e) => setMovieForm({ ...movieForm, short_description: e.target.value })}
              className="w-full rounded-xl border border-line bg-inputbg px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />

            <div>
              <p className="mb-2 text-xs font-medium text-ink2">انتخاب ژانرها:</p>
              <div className="flex flex-wrap gap-1.5">
                {genres.map((g) => {
                  const selected = movieForm.genre_ids.includes(g.id);
                  return (
                    <button
                      type="button"
                      key={g.id}
                      onClick={() =>
                        setMovieForm((f) => ({
                          ...f,
                          genre_ids: selected
                            ? f.genre_ids.filter((id) => id !== g.id)
                            : [...f.genre_ids, g.id],
                        }))
                      }
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        selected
                          ? "bg-accent text-accent-fg"
                          : "border border-line bg-surface2 text-ink2"
                      }`}
                    >
                      {g.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-accent-fg transition hover:bg-accent-hover"
            >
              ثبت فیلم
            </button>
          </form>

          {/* Movies List */}
          <div className="rounded-3xl border border-line bg-surface p-6 lg:col-span-2">
            <h2 className="mb-4 text-lg font-bold text-ink">لیست فیلم‌ها ({movies.length})</h2>
            <div className="space-y-3">
              {movies.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface2 p-4"
                >
                  <div>
                    <h3 className="font-bold text-ink">{m.title}</h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {m.director || "-"} | امتیاز {m.rating} | {m.showtimes_count || 0} سانس
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleMovieActive(m)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        m.is_active
                          ? "bg-emerald-500/15 text-emerald-500"
                          : "bg-surface text-muted"
                      }`}
                    >
                      {m.is_active ? "فعال" : "غیرفعال"}
                    </button>
                    <button
                      onClick={() => handleDeleteMovie(m.id)}
                      className="rounded-lg border border-rose-500/40 p-1.5 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: SHOWTIMES & HALLS ==================== */}
      {tab === "showtimes" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6">
            {/* Add Showtime */}
            <form
              onSubmit={handleAddShowtime}
              className="space-y-3 rounded-3xl border border-line bg-surface p-6"
            >
              <h2 className="text-lg font-bold text-ink">ایجاد سانس جدید</h2>
              <select
                value={showtimeForm.movie}
                onChange={(e) => setShowtimeForm({ ...showtimeForm, movie: Number(e.target.value) })}
                className="w-full rounded-xl border border-line bg-inputbg px-3 py-2.5 text-sm text-ink outline-none"
              >
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
              <select
                value={showtimeForm.hall}
                onChange={(e) => setShowtimeForm({ ...showtimeForm, hall: Number(e.target.value) })}
                className="w-full rounded-xl border border-line bg-inputbg px-3 py-2.5 text-sm text-ink outline-none"
              >
                {halls.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.capacity} صندلی)
                  </option>
                ))}
              </select>
              <input
                type="datetime-local"
                required
                value={showtimeForm.start_time}
                onChange={(e) => setShowtimeForm({ ...showtimeForm, start_time: e.target.value })}
                className="w-full rounded-xl border border-line bg-inputbg px-3 py-2.5 text-sm text-ink outline-none"
              />
              <input
                type="number"
                required
                placeholder="قیمت پایه (تومان)"
                value={showtimeForm.price}
                onChange={(e) => setShowtimeForm({ ...showtimeForm, price: Number(e.target.value) })}
                className="w-full rounded-xl border border-line bg-inputbg px-3 py-2.5 text-sm text-ink outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
              >
                ثبت سانس + ساخت صندلی‌ها
              </button>
            </form>

            {/* Add Hall */}
            <form
              onSubmit={handleAddHall}
              className="space-y-3 rounded-3xl border border-line bg-surface p-6"
            >
              <h2 className="text-lg font-bold text-ink">افزودن سالن جدید</h2>
              <input
                type="text"
                required
                placeholder="نام سالن (مثلاً سالن ۳ VIP)"
                value={hallForm.name}
                onChange={(e) => setHallForm({ ...hallForm, name: e.target.value })}
                className="w-full rounded-xl border border-line bg-inputbg px-3 py-2.5 text-sm text-ink outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={hallForm.rows}
                  onChange={(e) => setHallForm({ ...hallForm, rows: Number(e.target.value) })}
                  placeholder="ردیف"
                  className="rounded-xl border border-line bg-inputbg px-3 py-2 text-sm text-ink"
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={hallForm.seats_per_row}
                  onChange={(e) =>
                    setHallForm({ ...hallForm, seats_per_row: Number(e.target.value) })
                  }
                  placeholder="صندلی در ردیف"
                  className="rounded-xl border border-line bg-inputbg px-3 py-2 text-sm text-ink"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl border border-accent bg-accent-soft py-2 text-sm font-semibold text-accent-text hover:bg-accent hover:text-accent-fg"
              >
                ثبت سالن
              </button>
            </form>
          </div>

          {/* Showtimes List */}
          <div className="rounded-3xl border border-line bg-surface p-6 lg:col-span-2">
            <h2 className="mb-4 text-lg font-bold text-ink">سانس‌های فعال ({showtimes.length})</h2>
            <div className="space-y-3">
              {showtimes.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface2 p-4"
                >
                  <div>
                    <h3 className="font-bold text-ink">{s.movie_title}</h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {s.hall_name} | {s.jalali_date} ساعت {s.time_str} |{" "}
                      {s.price.toLocaleString("fa-IR")} تومان
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-text">
                      رزرو: {s.booked_seats} / {s.total_seats}
                    </span>
                    <button
                      onClick={() => handleDeleteShowtime(s.id)}
                      className="rounded-lg border border-rose-500/40 p-1.5 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: GENRES ==================== */}
      {tab === "genres" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <form
            onSubmit={handleAddGenre}
            className="space-y-4 rounded-3xl border border-line bg-surface p-6"
          >
            <h2 className="text-lg font-bold text-ink">افزودن ژانر جدید</h2>
            <input
              type="text"
              required
              placeholder="عنوان ژانر (مثلاً انیمیشن)"
              value={genreTitle}
              onChange={(e) => setGenreTitle(e.target.value)}
              className="w-full rounded-xl border border-line bg-inputbg px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-accent py-2.5 text-sm font-semibold text-accent-fg hover:bg-accent-hover"
            >
              ثبت ژانر
            </button>
          </form>

          <div className="rounded-3xl border border-line bg-surface p-6">
            <h2 className="mb-4 text-lg font-bold text-ink">ژانرهای موجود ({genres.length})</h2>
            <div className="space-y-2">
              {genres.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface2 px-4 py-3"
                >
                  <div>
                    <span className="font-semibold text-ink">{g.title}</span>
                    <span className="mr-2 text-xs text-muted">({g.movies_count || 0} فیلم)</span>
                  </div>
                  <button
                    onClick={() => handleDeleteGenre(g.id)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: TICKETS ==================== */}
      {tab === "tickets" && (
        <div className="space-y-4 rounded-3xl border border-line bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink">مدیریت تمام بلیط‌ها ({tickets.length})</h2>
            <div className="flex gap-2">
              {[
                { val: "", label: "همه" },
                { val: "confirmed", label: "تایید شده" },
                { val: "cancelled", label: "لغو شده" },
              ].map((f) => (
                <button
                  key={f.val}
                  onClick={() => setTicketFilter(f.val)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    ticketFilter === f.val
                      ? "bg-accent text-accent-fg"
                      : "border border-line bg-surface2 text-ink2"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="pb-3 font-medium">کد رهگیری</th>
                  <th className="pb-3 font-medium">کاربر</th>
                  <th className="pb-3 font-medium">فیلم</th>
                  <th className="pb-3 font-medium">صندلی</th>
                  <th className="pb-3 font-medium">مبلغ</th>
                  <th className="pb-3 font-medium">وضعیت</th>
                  <th className="pb-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {tickets.map((t) => (
                  <tr key={t.id} className="text-ink2">
                    <td className="py-3 font-mono text-xs">{t.booking_code.slice(0, 8).toUpperCase()}</td>
                    <td className="py-3 font-medium text-ink">{t.user_full_name}</td>
                    <td className="py-3">{t.movie_title}</td>
                    <td className="py-3">
                      {t.hall_name} — {t.seat_label}
                    </td>
                    <td className="py-3 font-semibold text-amber-500">
                      {t.final_price.toLocaleString("fa-IR")}
                    </td>
                    <td className="py-3">{t.status_display}</td>
                    <td className="py-3">
                      {t.status === "confirmed" && (
                        <button
                          onClick={() => handleCancelTicket(t.id)}
                          className="rounded-lg border border-rose-500/40 px-2.5 py-1 text-xs text-rose-500 hover:bg-rose-500/10"
                        >
                          لغو بلیط
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== TAB 6: USERS ==================== */}
      {tab === "users" && (
        <div className="rounded-3xl border border-line bg-surface p-6">
          <h2 className="mb-4 text-lg font-bold text-ink">کاربران سیستم ({users.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-line text-muted">
                  <th className="pb-3 font-medium">نام کاربری</th>
                  <th className="pb-3 font-medium">نام</th>
                  <th className="pb-3 font-medium">موبایل</th>
                  <th className="pb-3 font-medium">تعداد بلیط</th>
                  <th className="pb-3 font-medium">نقش ادمین</th>
                  <th className="pb-3 font-medium">وضعیت حساب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((u) => (
                  <tr key={u.id} className="text-ink2">
                    <td className="py-3 font-semibold text-ink">{u.username}</td>
                    <td className="py-3">{`${u.first_name} ${u.last_name}`.trim() || "-"}</td>
                    <td className="py-3">{u.mobile || "-"}</td>
                    <td className="py-3">{u.tickets_count}</td>
                    <td className="py-3">
                      <button
                        onClick={() => handleToggleUser(u, "is_staff")}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          u.is_staff
                            ? "bg-accent-soft text-accent-text"
                            : "bg-surface2 text-muted"
                        }`}
                      >
                        {u.is_staff ? "ادمین" : "کاربر عادی"}
                      </button>
                    </td>
                    <td className="py-3">
                      <button
                        onClick={() => handleToggleUser(u, "is_active")}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          u.is_active
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-rose-500/15 text-rose-500"
                        }`}
                      >
                        {u.is_active ? "فعال" : "مسدود"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
