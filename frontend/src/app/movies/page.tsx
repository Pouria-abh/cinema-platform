"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Genre, Movie } from "@/types/cinema";
import MovieCard from "@/components/MovieCard";
import { Search } from "lucide-react";

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getGenres().then(setGenres).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .getMovies({
          genre: selectedGenre || undefined,
          search: search.trim() || undefined,
        })
        .then(setMovies)
        .catch(() => setMovies([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [selectedGenre, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">فیلم‌ها و اکران‌ها</h1>
          <p className="mt-1 text-sm text-zinc-400">فیلتر بر اساس ژانر یا جستجو در عنوان فیلم‌ها</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی نام فیلم..."
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pr-10 pl-4 text-sm text-white placeholder-zinc-500 outline-none focus:border-rose-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedGenre("")}
          className={`rounded-xl px-4 py-2 text-xs font-medium transition ${
            selectedGenre === ""
              ? "bg-rose-600 text-white shadow-lg shadow-rose-600/20"
              : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
          }`}
        >
          همه ژانرها
        </button>
        {genres.map((g) => (
          <button
            key={g.id}
            onClick={() => setSelectedGenre(g.slug)}
            className={`rounded-xl px-4 py-2 text-xs font-medium transition ${
              selectedGenre === g.slug
                ? "bg-rose-600 text-white shadow-lg shadow-rose-600/20"
                : "border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
            }`}
          >
            {g.title}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-96 animate-pulse rounded-2xl bg-zinc-900" />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-12 text-center text-zinc-400">
          فیلمی با این مشخصات یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {movies.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </div>
  );
}
