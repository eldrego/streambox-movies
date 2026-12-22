import { useState } from 'react';
import { getMoviePosterUrl, type Movie } from '../api/moviesApi';

interface MovieCardProps {
  movie: Movie;
}

export function MovieCard({ movie }: MovieCardProps) {
  const [failedPosterUrl, setFailedPosterUrl] = useState<string | null>(null);
  const posterUrl = getMoviePosterUrl(movie.poster_path, 'w500');
  const showPoster = Boolean(posterUrl && failedPosterUrl !== posterUrl);
  const releaseYear = movie.release_date ? movie.release_date.slice(0, 4) : null;
  const rating = Number.isFinite(movie.vote_average)
    ? movie.vote_average.toFixed(1)
    : 'N/A';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-gray-100">
        {showPoster && posterUrl ? (
          <img
            src={posterUrl}
            alt={movie.title}
            loading="lazy"
            decoding="async"
            onError={() => setFailedPosterUrl(posterUrl)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            role="img"
            aria-label={`No poster available for ${movie.title}`}
            className="flex h-full w-full items-center justify-center p-4 text-center text-gray-400"
          >
            <span className="text-xs font-medium uppercase tracking-wide">
              No Poster
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 sm:text-base">
          {movie.title}
        </h3>

        {movie.overview ? (
          <p className="line-clamp-2 text-xs text-gray-600">{movie.overview}</p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs text-gray-500">
          <span>{releaseYear ?? '—'}</span>
          <span
            aria-label={`Rating ${rating} out of 10`}
            className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-800"
          >
            <span aria-hidden="true">★</span>
            <span>{rating}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
