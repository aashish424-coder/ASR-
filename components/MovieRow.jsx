import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, Plus, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tmdbPoster } from '../constants/config';
import { useMovieRow } from '../hooks/useMovies';
import { useToggleWatchlist, useWatchlistCheck } from '../services/watchlistService';
import { useAuth } from '../hooks/useAuth';
import { getMediaTitle, getMediaYear, getMediaRating, buildWatchlistPayload } from '../utils/movie';
import { Skeleton } from '../ui/Skeleton';

function MovieCard({ item, variant, position, onSelect }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toggleWatchlist = useToggleWatchlist();
  const mediaType = item.media_type || 'movie';
  const { data: inWatchlist } = useWatchlistCheck(item.id, mediaType, isAuthenticated);
  const title = getMediaTitle(item);
  const poster = tmdbPoster(item.poster_path);

  const handlePlay = (e) => {
    e.stopPropagation();
    onSelect?.(item);
    navigate(`/movie/${item.id}`);
  };

  const handleWatchlist = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleWatchlist.mutate(buildWatchlistPayload(item, mediaType));
  };

  return (
    <motion.article
      whileHover={{ y: -8, scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 220, damping: 18 }}
      onClick={() => onSelect?.(item)}
      className="group/card relative min-w-[180px] cursor-pointer overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-[var(--color-bg-elevated)] shadow-[var(--shadow-lg)]"
    >
      <div className="relative h-[260px] overflow-hidden">
        {variant === 'top-10' && position ? (
          <div className="absolute left-2 top-2 z-20 text-[3.75rem] font-black leading-none text-white/20">
            {position}
          </div>
        ) : null}
        {poster ? (
          <img src={poster} alt={title} className="h-full w-full object-cover transition duration-500 group-hover/card:scale-110" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center bg-[var(--color-bg-muted)] text-sm text-[var(--color-text-muted)]">No image</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3">
          <div>
            <p className="text-sm font-semibold text-white">{title}</p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {getMediaRating(item)} {getMediaYear(item) ? `• ${getMediaYear(item)}` : ''}
            </p>
          </div>
          <div className="rounded-full border border-white/20 bg-black/50 p-2 backdrop-blur-md">
            <Play size={14} className="text-white" />
          </div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition duration-300 group-hover/card:opacity-100">
          <button type="button" onClick={handlePlay} className="rounded-full border border-white/20 bg-white/10 p-3 backdrop-blur-md transition hover:bg-white/20">
            <Play size={16} className="text-white" />
          </button>
          <button type="button" onClick={handleWatchlist} className="rounded-full border border-white/20 bg-white/10 p-3 backdrop-blur-md transition hover:bg-white/20">
            {inWatchlist ? <Check size={16} className="text-white" /> : <Plus size={16} className="text-white" />}
          </button>
        </div>
      </div>

      {item.progress ? (
        <div className="space-y-2 px-3 pb-3 pt-2">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-[var(--color-text-muted)]">
            <span>Continue Watching</span>
            <span>{Math.round(item.progress)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-[var(--color-primary)]" style={{ width: `${item.progress}%` }} />
          </div>
        </div>
      ) : null}
    </motion.article>
  );
}

export function MovieRow({ title, rowKey, genre, subtitle, variant = 'default', onSelect, enabled = true }) {
  const rowRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const { data: items = [], isLoading, isError, error } = useMovieRow(rowKey, genre, enabled);

  const updateScrollState = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollState();
    const el = rowRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    return () => el.removeEventListener('scroll', updateScrollState);
  }, [items]);

  const scrollRow = (direction) => {
    rowRef.current?.scrollBy({ left: direction === 'left' ? -360 : 360, behavior: 'smooth' });
  };

  if (!enabled) return null;

  return (
    <section className="group space-y-3">
      <div className="flex items-center justify-between px-2">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-[var(--color-text-muted)]">{subtitle}</p> : null}
        </div>
      </div>

      {isError ? (
        <p className="px-2 text-sm text-red-400">Failed to load row: {error?.message || 'Unknown error'}</p>
      ) : null}

      <div className="relative">
        <button
          type="button"
          onClick={() => scrollRow('left')}
          className={`absolute left-1 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/70 p-2 text-white opacity-0 transition ${canScrollLeft ? 'group-hover:opacity-100' : 'pointer-events-none'} backdrop-blur-md`}
          aria-label="Scroll left"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => scrollRow('right')}
          className={`absolute right-1 top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/70 p-2 text-white opacity-0 transition ${canScrollRight ? 'group-hover:opacity-100' : 'pointer-events-none'} backdrop-blur-md`}
          aria-label="Scroll right"
        >
          <ChevronRight size={18} />
        </button>

        <div ref={rowRef} className="scrollbar-hide flex gap-4 overflow-x-auto pb-4">
          {isLoading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="min-w-[180px]">
                  <Skeleton className="h-[260px] w-full rounded-[var(--radius-xl)]" />
                </div>
              ))
            : items.length === 0
              ? <p className="px-2 py-8 text-sm text-[var(--color-text-muted)]">No titles available.</p>
              : items.map((item, index) => (
                  <MovieCard
                    key={`${item.id}-${index}`}
                    item={item}
                    variant={variant}
                    position={variant === 'top-10' ? index + 1 : null}
                    onSelect={onSelect}
                  />
                ))}
        </div>
      </div>
    </section>
  );
}
