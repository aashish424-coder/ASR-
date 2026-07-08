import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, User } from 'lucide-react';
import { tmdbPoster } from '../../constants/config';
import { useDebounce } from '../../hooks/useDebounce';
import { useMovieSearch, useTrendingMovies } from '../../hooks/useMovies';
import { getMediaTitle } from '../../utils/movie';
import { Skeleton } from '../../ui/Skeleton';
import { Loader } from '../../ui/Loader';

function SearchResultCard({ item, type }) {
  const isPerson = type === 'people' || item.known_for;
  const title = isPerson ? item.name : getMediaTitle(item);
  const image = isPerson
    ? tmdbPoster(item.profile_path, 'w185')
    : tmdbPoster(item.poster_path);
  const link = isPerson ? null : `/movie/${item.id}`;

  const content = (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1f1f1f] transition hover:border-white/20">
      {image ? (
        <img src={image} alt={title} className="h-48 w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-48 items-center justify-center bg-[var(--color-bg-muted)]">
          <User size={32} className="text-[var(--color-text-muted)]" />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-white">{title}</h3>
          <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-xs capitalize text-[var(--color-text-muted)]">{type}</span>
        </div>
        {!isPerson && item.overview && (
          <p className="mt-2 text-sm leading-6 text-[#b3b3b3]">{item.overview.slice(0, 100)}...</p>
        )}
      </div>
    </div>
  );

  return link ? <Link to={link}>{content}</Link> : content;
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const debouncedQuery = useDebounce(query, 300);
  const { data: results, isLoading, isFetching } = useMovieSearch(debouncedQuery);
  const { data: trending = [] } = useTrendingMovies();

  const suggestions = trending.slice(0, 6).map((m) => getMediaTitle(m));

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (q) setSearchParams({ q }, { replace: true });
    else setSearchParams({}, { replace: true });
  }, [debouncedQuery, setSearchParams]);

  const movies = results?.movies || [];
  const tv = results?.tv || [];
  const people = results?.people || [];
  const hasResults = movies.length + tv.length + people.length > 0;
  const showLoading = debouncedQuery.length >= 2 && (isLoading || isFetching);

  return (
    <div className="text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/10 bg-[#1f1f1f]/80 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8">
          <label htmlFor="search" className="mb-3 block text-sm font-medium uppercase tracking-[0.2em] text-[#b3b3b3]">
            Search
          </label>
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/30 px-4 py-3">
            <SearchIcon size={18} className="text-[#b3b3b3]" />
            <input
              id="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, genres, or people"
              className="w-full bg-transparent text-base outline-none placeholder:text-[#7a7a7a]"
              autoFocus
            />
            {showLoading && <Loader size="sm" />}
          </div>
          {!query && suggestions.length > 0 && (
            <div className="mt-6">
              <p className="mb-3 text-sm font-medium text-[#d2d2d2]">Trending searches</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-sm text-[#e5e5e5] transition hover:bg-white/20"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {showLoading && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        )}

        {!showLoading && debouncedQuery.length >= 2 && !hasResults && (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-[#b3b3b3]">
            No results for &ldquo;{debouncedQuery}&rdquo;. Try another title.
          </div>
        )}

        {!showLoading && hasResults && (
          <div className="space-y-10">
            {movies.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-semibold">Movies</h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {movies.map((m) => <SearchResultCard key={`m-${m.id}`} item={m} type="movie" />)}
                </div>
              </section>
            )}
            {tv.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-semibold">TV Shows</h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {tv.map((m) => <SearchResultCard key={`t-${m.id}`} item={m} type="tv" />)}
                </div>
              </section>
            )}
            {people.length > 0 && (
              <section>
                <h2 className="mb-4 text-lg font-semibold">Actors</h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {people.map((p) => <SearchResultCard key={`p-${p.id}`} item={p} type="people" />)}
                </div>
              </section>
            )}
          </div>
        )}

        {!query && (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-[#b3b3b3]">
            Start typing to see instant search results.
          </div>
        )}
      </div>
    </div>
  );
}
