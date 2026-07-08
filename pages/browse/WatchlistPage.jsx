import { Link } from 'react-router-dom';
import { BookmarkCheck, Sparkles, Trash2 } from 'lucide-react';
import { tmdbPoster } from '../../constants/config';
import { useQueryClient } from '@tanstack/react-query';
import { useWatchlist, watchlistService, watchlistKeys } from '../../services/watchlistService';
import { Skeleton } from '../../ui/Skeleton';
import { Loader } from '../../ui/Loader';

export function WatchlistPage() {
  const queryClient = useQueryClient();
  const { data: saved = [], isLoading, isError } = useWatchlist();

  const handleRemove = async (id) => {
    await watchlistService.removeItem(id);
    queryClient.invalidateQueries({ queryKey: watchlistKeys.all });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  return (
    <div className="text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-[28px] border border-white/10 bg-[linear-gradient(120deg,rgba(229,9,20,0.16),transparent_60%)] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-[#e5e5e5]">
              <Sparkles size={16} />
              Saved titles
            </div>
            <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">My List</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#b3b3b3]">
              Your personal watchlist synced to your account.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-[#d2d2d2]">
            <BookmarkCheck size={16} />
            {saved.length} saved titles
          </div>
        </div>

        {isError && (
          <p className="mt-8 text-center text-red-400">Failed to load watchlist.</p>
        )}

        {!isError && saved.length === 0 && (
          <div className="mt-12 rounded-2xl border border-dashed border-white/15 p-12 text-center text-[var(--color-text-muted)]">
            Your list is empty. Browse movies and add titles to your list.
            <Link to="/" className="mt-4 block text-[var(--color-primary)] hover:underline">Explore titles</Link>
          </div>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-[24px]" />)
            : saved.map((movie) => (
                <article key={movie.id} className="overflow-hidden rounded-[24px] border border-white/10 bg-[#1f1f1f] shadow-[0_16px_45px_rgba(0,0,0,0.35)]">
                  <Link to={`/movie/${movie.tmdb_id}`}>
                    <img
                      src={tmdbPoster(movie.poster_path)}
                      alt={movie.title}
                      className="h-56 w-full object-cover"
                      loading="lazy"
                    />
                  </Link>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <Link to={`/movie/${movie.tmdb_id}`} className="text-lg font-semibold hover:text-[var(--color-primary)]">
                        {movie.title}
                      </Link>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-[#d2d2d2]">
                          {movie.vote_average?.toFixed(1) || '—'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemove(movie.id)}
                          className="rounded-full p-2 text-[var(--color-text-muted)] transition hover:bg-white/10 hover:text-red-400"
                          aria-label="Remove from watchlist"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    {movie.overview && (
                      <p className="mt-3 text-sm leading-6 text-[#b3b3b3]">{movie.overview.slice(0, 120)}...</p>
                    )}
                  </div>
                </article>
              ))}
        </div>
      </div>
    </div>
  );
}
