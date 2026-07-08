import { motion } from 'framer-motion';
import { Info, Play, Plus, Check, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { tmdbBackdrop } from '../constants/config';
import { useTrendingMovies, useMovieDetail } from '../hooks/useMovies';
import { useToggleWatchlist, useWatchlistCheck } from '../services/watchlistService';
import { useAuth } from '../hooks/useAuth';
import {
  getMediaTitle,
  getMediaYear,
  getMediaRating,
  getYoutubeTrailer,
  formatRuntime,
  buildWatchlistPayload,
} from '../utils/movie';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';

const MovieDetails = lazy(() => import('./MovieDetails'));

export function HeroBanner() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: trending = [], isLoading, isError } = useTrendingMovies();
  const toggleWatchlist = useToggleWatchlist();
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  const [playFullTrailer, setPlayFullTrailer] = useState(false);

  const featuredMovie = trending[featuredIndex] || trending[0];
  const movieId = featuredMovie?.id;
  const { data: movieDetail } = useMovieDetail(movieId);
  const displayMovie = movieDetail || featuredMovie;
  const { data: inWatchlist } = useWatchlistCheck(movieId, 'movie', isAuthenticated && Boolean(movieId));

  // Automatic rotation disabled by user request
  // useEffect(() => {
  //   if (trending.length <= 1) return;
  //   const interval = setInterval(() => {
  //     setFeaturedIndex((v) => (v + 1) % trending.length);
  //   }, 120000);
  //   return () => clearInterval(interval);
  // }, [trending.length]);

  useEffect(() => {
    let cancelled = false;
    const reset = setTimeout(() => { if (!cancelled) setShowTrailer(false); }, 0);
    const show = setTimeout(() => { if (!cancelled) setShowTrailer(true); }, 500);
    return () => { cancelled = true; clearTimeout(reset); clearTimeout(show); };
  }, [featuredIndex, movieId]);

  const trailer = useMemo(
    () => getYoutubeTrailer(displayMovie?.videos),
    [displayMovie],
  );

  if (isLoading) {
    return <Skeleton className="min-h-[100svh] w-full rounded-none" />;
  }

  if (isError || !displayMovie) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-[var(--color-text-muted)]">
        Unable to load featured content.
      </div>
    );
  }

  const title = getMediaTitle(displayMovie);
  const heroImage = tmdbBackdrop(displayMovie.backdrop_path);
  const genres = displayMovie.genres?.map((g) => g.name).join(', ');

  const handlePlay = () => {
    if (trailer) {
      setPlayFullTrailer(true);
    } else {
      navigate(`/movie/${movieId}`);
    }
  };

  const handleWatchlist = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleWatchlist.mutate(buildWatchlistPayload(displayMovie, 'movie'));
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative flex min-h-[100svh] items-end overflow-hidden"
      >
        {showTrailer && trailer ? (
          <div className="absolute inset-0 overflow-hidden">
            <iframe
              title={`${title} trailer`}
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=${muted ? 1 : 0}&controls=0&loop=1&playlist=${trailer.key}&modestbranding=1`}
              className="pointer-events-none absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2"
              allow="autoplay; encrypted-media"
            />
          </div>
        ) : (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${heroImage})` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg)] via-transparent to-transparent" />

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="absolute bottom-32 right-6 z-20 rounded-full border border-white/20 bg-black/50 p-3 backdrop-blur-md transition hover:bg-black/70"
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 pb-20 pt-36 md:px-10 lg:px-12">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl text-4xl font-black leading-none sm:text-5xl lg:text-7xl"
          >
            {title}
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-text-secondary)]"
          >
            {getMediaYear(displayMovie) && <span>{getMediaYear(displayMovie)}</span>}
            {getMediaRating(displayMovie) && <span>{getMediaRating(displayMovie)} ★</span>}
            {displayMovie.runtime > 0 && <span>{formatRuntime(displayMovie.runtime)}</span>}
            {genres && <span className="rounded-full border border-white/20 px-2.5 py-1 text-xs">{genres}</span>}
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="max-w-2xl text-base leading-7 text-[var(--color-text-secondary)] sm:text-lg"
          >
            {displayMovie.overview}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center gap-3"
          >
            <Button variant="primary" icon={<Play size={18} />} onClick={handlePlay}>
              Play
            </Button>
            <Button variant="secondary" icon={<Info size={18} />} onClick={() => setShowModal(true)}>
              More Info
            </Button>
            <Button
              variant="ghost"
              icon={inWatchlist ? <Check size={18} /> : <Plus size={18} />}
              onClick={handleWatchlist}
            >
              {inWatchlist ? 'In My List' : 'My List'}
            </Button>
          </motion.div>
        </div>
      </motion.header>

      {showModal && movieId ? (
        <Suspense fallback={null}>
          <MovieDetails movieId={movieId} onClose={() => setShowModal(false)} />
        </Suspense>
      ) : null}

      {playFullTrailer && trailer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm">
          <button 
            type="button"
            className="absolute right-6 top-6 z-[110] rounded-full bg-white/10 p-3 text-white transition hover:bg-white hover:text-black"
            onClick={() => setPlayFullTrailer(false)}
          >
            <X size={24} />
          </button>
          <iframe
            title={`${title} full trailer`}
            src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&controls=1&modestbranding=1`}
            className="h-[80vh] w-[90vw] max-w-6xl rounded-2xl shadow-[0_20px_80px_rgba(0,0,0,0.5)] border border-white/10"
            allow="autoplay; encrypted-media; fullscreen"
            allowFullScreen
          />
        </div>
      )}
    </>
  );
}
