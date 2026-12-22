import { useEffect, useState } from 'react';
import { fetchMovies, type Movie } from '../api/moviesApi';
import { MovieCard } from '../components/MovieCard';
import { reportError } from '../newrelicEvents';

const MOVIES_GRID_CLASS =
  'grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-4 lg:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] lg:gap-6';

const SKELETON_COUNT = 8;

function MoviesGridSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading movies"
      className={MOVIES_GRID_CLASS}
    >
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <div
          key={index}
          className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
        >
          <div className="aspect-[2/3] w-full animate-pulse bg-gray-200" />
          <div className="flex flex-col gap-2 p-3">
            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
            <div className="h-3 w-full animate-pulse rounded bg-gray-200" />
            <div className="mt-2 flex items-center justify-between">
              <div className="h-3 w-10 animate-pulse rounded bg-gray-200" />
              <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MoviesApp() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetchMovies(controller.signal)
      .then((results) => {
        if (!controller.signal.aborted) {
          setMovies(results);
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        reportError(err);
        setError('Unable to load movies right now. Please try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [reloadKey]);

  return (
    <section className="p-4 sm:p-6">
      <h2 className="mb-4 text-xl font-semibold sm:text-2xl">Movies</h2>

      {loading ? (
        <MoviesGridSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((prev) => prev + 1)}
            className="rounded border border-red-300 bg-white px-3 py-1.5 font-medium text-red-800 transition-colors hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      ) : movies.length === 0 ? (
        <p className="text-sm text-gray-500">No movies found.</p>
      ) : (
        <div className={MOVIES_GRID_CLASS}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </section>
  );
}
