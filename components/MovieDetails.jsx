import { useState, useEffect } from 'react';
import { movieService } from '../services/movieService';
import { useToggleWatchlist, useWatchlistCheck } from '../services/watchlistService';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Plus, Star, Share2, Play } from 'lucide-react';
import { tmdbBackdrop, tmdbPoster } from '../constants/config';
import {
  getMediaTitle,
  getYoutubeTrailer,
  formatRuntime,
  buildWatchlistPayload,
} from '../utils/movie';

function TrailerPlayer({ trailer, muted }) {
  if (!trailer) return null;
  return (
    <iframe
      title="Trailer"
      src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=${muted ? 1 : 0}&controls=1&modestbranding=1`}
      className="h-full w-full"
      allow="autoplay; encrypted-media; fullscreen"
      allowFullScreen
    />
  );
}

function MovieDetails({ movieId, onClose }) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFullTrailer, setShowFullTrailer] = useState(false);
  const { isAuthenticated } = useAuth();
  const toggleWatchlist = useToggleWatchlist();
  const { data: inWatchlist } = useWatchlistCheck(movieId, 'movie', isAuthenticated);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const { data } = await movieService.getMovieDetail(movieId);
        if (!cancelled) setMovie(data);
      } catch {
        if (!cancelled) setError('Failed to load movie details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [movieId]);

  if (loading) return null;

  if (error || !movie) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70">
        <p className="text-white">{error || 'Not found'}</p>
      </div>
    );
  }

  const trailer = getYoutubeTrailer(movie.videos);
  const title = getMediaTitle(movie);
  const cast = movie.credits?.cast?.slice(0, 8) || [];
  const director = movie.credits?.crew?.find((c) => c.job === 'Director');
  const recommendations = movie.recommendations?.results?.slice(0, 6) || [];

  const handleShare = async () => {
    const url = `${window.location.origin}/movie/${movieId}`;
    if (navigator.share) {
      await navigator.share({ title, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  const handleWatchlist = () => {
    toggleWatchlist.mutate(buildWatchlistPayload(movie, 'movie'));
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 pt-10 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative mb-10 w-full max-w-4xl overflow-hidden rounded-lg bg-[#181818] text-white shadow-2xl"
          initial={{ scale: 0.9, y: 50, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 50, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="absolute right-4 top-4 z-50 rounded-full bg-[#181818] p-2 transition-colors hover:bg-white hover:text-black"
            onClick={onClose}
          >
            <X size={24} />
          </button>

          <div className="relative aspect-video bg-black">
            {showFullTrailer && trailer ? (
              <TrailerPlayer trailer={trailer} muted={false} />
            ) : trailer ? (
              <TrailerPlayer trailer={trailer} muted />
            ) : (
              <div
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url(${tmdbBackdrop(movie.backdrop_path)})` }}
              />
            )}
          </div>

          <div className="p-8 md:p-12">
            <h2 className="mb-4 text-3xl font-bold md:text-5xl">{title}</h2>

            <div className="mb-6 flex flex-wrap items-center gap-4 text-sm font-medium text-gray-300">
              <span className="flex items-center gap-1 font-semibold text-green-500">
                <Star size={16} fill="currentColor" /> {(movie.vote_average * 10).toFixed(0)}% Match
              </span>
              <span>{movie.release_date?.substring(0, 4)}</span>
              {movie.runtime > 0 && <span>{formatRuntime(movie.runtime)}</span>}
              <span className="rounded border border-gray-500 px-1 text-xs">HD</span>
            </div>

            <div className="mb-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowFullTrailer(true)}
                className="flex items-center gap-2 rounded bg-white px-6 py-2 font-bold text-black transition-colors hover:bg-white/80"
              >
                <Play size={18} /> Play Trailer
              </button>
              <button
                type="button"
                onClick={handleWatchlist}
                className="flex items-center gap-2 rounded border border-gray-500 bg-transparent px-4 py-2 transition-colors hover:border-white"
              >
                {inWatchlist ? <Check size={20} /> : <Plus size={20} />}
                {inWatchlist ? 'Remove' : 'My List'}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-2 rounded border border-gray-500 bg-transparent px-4 py-2 transition-colors hover:border-white"
              >
                <Share2 size={18} /> Share
              </button>
            </div>

            <div className="flex flex-col gap-8 md:flex-row">
              <div className="md:w-2/3">
                <p className="text-base leading-relaxed text-gray-200">{movie.overview}</p>
                {cast.length > 0 && (
                  <div className="mt-6">
                    <p className="mb-2 text-sm text-gray-500">Cast</p>
                    <p className="text-sm text-gray-300">{cast.map((c) => c.name).join(', ')}</p>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 text-sm md:w-1/3">
                <div>
                  <span className="text-gray-500">Genres: </span>
                  <span className="text-gray-300">{movie.genres?.map((g) => g.name).join(', ')}</span>
                </div>
                {director && (
                  <div>
                    <span className="text-gray-500">Director: </span>
                    <span className="text-gray-300">{director.name}</span>
                  </div>
                )}
                <div>
                  <span className="text-gray-500">Languages: </span>
                  <span className="text-gray-300">{movie.spoken_languages?.map((l) => l.english_name).join(', ')}</span>
                </div>
              </div>
            </div>

            {recommendations.length > 0 && (
              <div className="mt-10">
                <h3 className="mb-4 text-lg font-semibold">More Like This</h3>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {recommendations.map((rec) => (
                    <img
                      key={rec.id}
                      src={tmdbPoster(rec.poster_path)}
                      alt={getMediaTitle(rec)}
                      className="h-32 w-24 shrink-0 rounded object-cover"
                      loading="lazy"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default MovieDetails;
