import { fireEvent, render } from '@testing-library/react';
import { fetchMovies, getMoviePosterUrl } from '../api/moviesApi';
import App from './app';

// moviesApi reads import.meta.env, which Jest cannot parse, and it calls TMDB
// over the network — neither belongs in a unit test.
jest.mock('../api/moviesApi', () => ({
  fetchMovies: jest.fn(),
  getMoviePosterUrl: jest.fn((path: string | null | undefined) =>
    path ? `https://image.tmdb.org/t/p/w500/${path.replace(/^\/+/, '')}` : null,
  ),
}));

const mockedFetchMovies = jest.mocked(fetchMovies);
const mockedGetMoviePosterUrl = jest.mocked(getMoviePosterUrl);

const sampleMovie = {
  id: 1,
  title: 'Project Hail Mary',
  poster_path: '/hail-mary.jpg',
  overview: 'An astronaut wakes up alone on a spacecraft.',
  release_date: '2026-03-20',
  vote_average: 8.64,
};

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetMoviePosterUrl.mockImplementation((path) =>
      path
        ? `https://image.tmdb.org/t/p/w500/${path.replace(/^\/+/, '')}`
        : null,
    );
  });

  it('should render movies as responsive cards with poster and metadata', async () => {
    mockedFetchMovies.mockResolvedValue([sampleMovie]);

    const { findByRole, getByAltText, getByText } = render(<App />);

    expect(
      await findByRole('heading', { name: 'Project Hail Mary' }),
    ).toBeTruthy();
    expect(getByText('2026')).toBeTruthy();
    expect(getByText('8.6')).toBeTruthy();
    expect(getByText(sampleMovie.overview)).toBeTruthy();

    const poster = getByAltText('Project Hail Mary') as HTMLImageElement;
    expect(poster.getAttribute('src')).toBe(
      'https://image.tmdb.org/t/p/w500/hail-mary.jpg',
    );
  });

  it('should show a fallback placeholder when a poster is missing or fails to load', async () => {
    mockedFetchMovies.mockResolvedValue([
      { ...sampleMovie, id: 2, title: 'Untitled Indie', poster_path: null },
      sampleMovie,
    ]);

    const { findByRole, getByAltText, getAllByRole } = render(<App />);

    await findByRole('heading', { name: 'Untitled Indie' });
    expect(
      getByAltText('Project Hail Mary'),
    ).toBeTruthy();

    fireEvent.error(getByAltText('Project Hail Mary'));

    const placeholders = getAllByRole('img', { name: /No poster available/i });
    expect(placeholders).toHaveLength(2);
  });

  it('should show an empty state when no movies are returned', async () => {
    mockedFetchMovies.mockResolvedValue([]);

    const { findByText } = render(<App />);

    expect(await findByText('No movies found.')).toBeTruthy();
  });

  it('should show an error alert and retry when loading fails', async () => {
    mockedFetchMovies
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce([sampleMovie]);

    const { findByRole, getByRole } = render(<App />);

    expect(await findByRole('alert')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'Retry' }));

    expect(
      await findByRole('heading', { name: 'Project Hail Mary' }),
    ).toBeTruthy();
    expect(mockedFetchMovies).toHaveBeenCalledTimes(2);
  });
});
