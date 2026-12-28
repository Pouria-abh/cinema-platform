import Link from "next/link";
import { Movie } from "@/types/cinema";
import { Star, Clock, Film, Ticket } from "lucide-react";

export default function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link
      href={`/movies/${encodeURIComponent(movie.slug)}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 transition duration-300 hover:-translate-y-1 hover:border-rose-500/40 hover:shadow-2xl hover:shadow-rose-500/10"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-gradient-to-br from-zinc-800 to-zinc-950">
        {movie.image_url ? (
          <img
            src={movie.image_url}
            alt={movie.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-zinc-600">
            <Film className="h-12 w-12" />
            <span className="text-xs">{movie.title}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-lg bg-zinc-950/80 px-2 py-1 text-xs font-bold text-amber-400 backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-amber-400" />
          {movie.rating}
        </div>

        {movie.genres.length > 0 && (
          <div className="absolute top-3 right-3 flex flex-wrap gap-1">
            {movie.genres.slice(0, 2).map((g) => (
              <span
                key={g.id}
                className="rounded-lg bg-zinc-950/75 px-2.5 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-md"
              >
                {g.title}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="line-clamp-1 text-lg font-bold text-white transition group-hover:text-rose-400">
            {movie.title}
          </h3>
          <div className="mt-1.5 flex items-center gap-3 text-xs text-zinc-400">
            <span>{movie.director || "کارگردان نامشخص"}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {movie.duration_minutes} دقیقه
            </span>
          </div>
          {movie.short_description && (
            <p className="mt-2 line-clamp-2 text-xs leading-6 text-zinc-400">
              {movie.short_description}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3">
          <span className="text-xs text-zinc-500">سال {movie.release_year}</span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/15 px-3 py-1.5 text-xs font-semibold text-rose-400 transition group-hover:bg-rose-600 group-hover:text-white">
            <Ticket className="h-3.5 w-3.5" />
            رزرو بلیط
          </span>
        </div>
      </div>
    </Link>
  );
}
