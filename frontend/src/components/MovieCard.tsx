import Link from "next/link";
import { Movie } from "@/types/cinema";
import { Star, Clock, Film, Ticket } from "lucide-react";

export default function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link
      href={`/movies/${encodeURIComponent(movie.slug)}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-xl"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-surface2">
        {movie.image_url ? (
          <img
            src={movie.image_url}
            alt={movie.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
            <Film className="h-12 w-12" />
            <span className="px-4 text-center text-xs">{movie.title}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-xs font-bold text-amber-400 backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-amber-400" />
          {movie.rating}
        </div>

        {movie.genres.length > 0 && (
          <div className="absolute top-3 right-3 flex flex-wrap gap-1">
            {movie.genres.slice(0, 2).map((g) => (
              <span
                key={g.id}
                className="rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md"
              >
                {g.title}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="line-clamp-1 text-lg font-bold text-ink transition group-hover:text-accent-text">
            {movie.title}
          </h3>
          <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
            <span className="truncate">{movie.director || "کارگردان نامشخص"}</span>
            <span>•</span>
            <span className="flex shrink-0 items-center gap-1">
              <Clock className="h-3 w-3" />
              {movie.duration_minutes} دقیقه
            </span>
          </div>
          {movie.short_description && (
            <p className="mt-2 line-clamp-2 text-xs leading-6 text-ink2">
              {movie.short_description}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <span className="text-xs text-muted">سال {movie.release_year}</span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent-text transition group-hover:bg-accent group-hover:text-accent-fg">
            <Ticket className="h-3.5 w-3.5" />
            رزرو بلیط
          </span>
        </div>
      </div>
    </Link>
  );
}
