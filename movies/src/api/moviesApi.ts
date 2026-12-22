import axios from 'axios';

const apiKey = import.meta.env.VITE_TMDB_API_KEY;
const baseURL = import.meta.env.VITE_APP_BASE_URL;
const posterImageBaseUrl = import.meta.env.VITE_APP_IMAGE_URL_WIDTH50;
const originalImageBaseUrl = import.meta.env.VITE_APP_IMAGE_URL_ORIGINAL;

export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  overview?: string;
  release_date?: string;
  vote_average: number;
}

export const moviesApi = axios.create({
  baseURL,
  timeout: 8000,
});

export function getMoviePosterUrl(
  posterPath: string | null | undefined,
  size: 'w500' | 'original' = 'w500',
): string | null {
  const imageBaseUrl =
    size === 'original' ? originalImageBaseUrl : posterImageBaseUrl;

  if (!posterPath || !imageBaseUrl) {
    return null;
  }

  return `${imageBaseUrl.replace(/\/+$/, '')}/${posterPath.replace(/^\/+/, '')}`;
}

export async function fetchMovies(signal?: AbortSignal): Promise<Movie[]> {
  const res = await moviesApi.get<{ results?: Movie[] }>('/movie/popular', {
    params: { api_key: apiKey },
    signal,
  });

  return Array.isArray(res.data?.results) ? res.data.results : [];
}
