import { Link } from 'react-router-dom';
import { tmdbPoster } from '../../constants/config';
import { useProfileSummary } from '../../services/watchlistService';
import { Loader } from '../../ui/Loader';

export function ProfilePage() {
  const { data, isLoading, isError } = useProfileSummary();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex h-64 items-center justify-center text-[var(--color-text-muted)]">
        Failed to load profile.
      </div>
    );
  }

  const { user, stats, continue_watching: continueWatching } = data;
  const avatarLetter = (user.username || user.email || 'U').charAt(0).toUpperCase();

  return (
    <div className="text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-white/10 bg-[#1f1f1f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#e50914] to-[#f59e0b] text-2xl font-bold">
                {avatarLetter}
              </div>
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-[#b3b3b3]">Member</p>
                <h1 className="mt-2 text-2xl font-semibold">{user.email}</h1>
                <p className="mt-2 text-sm text-[#d2d2d2]">@{user.username}</p>
              </div>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <p className="text-sm text-[#b3b3b3]">Watchlist</p>
                <p className="mt-2 text-2xl font-semibold">{stats.watchlist_count}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <p className="text-sm text-[#b3b3b3]">Continue</p>
                <p className="mt-2 text-2xl font-semibold">{stats.continue_count}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <p className="text-sm text-[#b3b3b3]">Recently viewed</p>
                <p className="mt-2 text-2xl font-semibold">{stats.history_count}</p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-[#1f1f1f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <h2 className="text-xl font-semibold">Continue Watching</h2>
            {continueWatching.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--color-text-muted)]">Nothing in progress yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {continueWatching.map((item) => (
                  <Link
                    key={item.id}
                    to={`/movie/${item.tmdb_id}`}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3 transition hover:bg-black/40"
                  >
                    <img
                      src={tmdbPoster(item.poster_path)}
                      alt={item.title}
                      className="h-16 w-14 rounded-lg object-cover"
                      loading="lazy"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-[#b3b3b3]">{Math.round(item.progress_percent)}% complete</p>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full bg-[var(--color-primary)]" style={{ width: `${item.progress_percent}%` }} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
