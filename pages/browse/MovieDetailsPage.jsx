import { motion } from 'framer-motion';
import { ArrowLeft, Play, Plus, Check, Share2, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { tmdbBackdrop, tmdbPoster } from '../../constants/config';
import { useMovieDetail } from '../../hooks/useMovies';
import { useToggleWatchlist, useWatchlistCheck } from '../../services/watchlistService';
import { useAuth } from '../../hooks/useAuth';
import {
  getMediaTitle,
  getMediaRating,
  getYoutubeTrailer,
  formatRuntime,
  buildWatchlistPayload,
} from '../../utils/movie';
import { Loader } from '../../ui/Loader';

export function MovieDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { data: movie, isLoading, isError } = useMovieDetail(id);
  const toggleWatchlist = useToggleWatchlist();
  const { data: inWatchlist } = useWatchlistCheck(Number(id), 'movie', isAuthenticated);
  const [showTrailer, setShowTrailer] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader size="xl" />
      </div>
    );
  }

  if (isError || !movie) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-white">
        <p>Movie not found.</p>
        <Link to="/" className="text-[var(--color-primary)] hover:underline">Back to Home</Link>
      </div>
    );
  }

  const title = getMediaTitle(movie);
  const trailer = getYoutubeTrailer(movie.videos);
  const cast = movie.credits?.cast?.slice(0, 10) || [];
  const director = movie.credits?.crew?.find((c) => c.job === 'Director');
  const recommendations = movie.recommendations?.results?.slice(0, 8) || [];

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title, url });
    else await navigator.clipboard.writeText(url);
  };

  return (
    <div className="text-white">
      <div className="relative">
        {showTrailer && trailer ? (
          <div className="aspect-video w-full bg-black">
            <iframe
              title="Trailer"
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&controls=1`}
              className="h-full w-full"
              allowFullScreen
            />
          </div>
        ) : (
          <div
            className="h-[50vh] bg-cover bg-center sm:h-[60vh]"
            style={{ backgroundImage: `url(${tmdbBackdrop(movie.backdrop_path)})` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg)] to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-white">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8 lg:flex-row">
          <img
            src={tmdbPoster(movie.poster_path)}
            alt={title}
            className="mx-auto h-80 w-56 shrink-0 rounded-xl object-cover shadow-2xl lg:mx-0"
          />
          <div className="flex-1">
            <h1 className="text-4xl font-bold sm:text-5xl">{title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-[var(--color-text-secondary)]">
              <span className="flex items-center gap-1 text-green-500">
                <Star size={14} fill="currentColor" /> {getMediaRating(movie)} ★
              </span>
              <span>{movie.release_date?.substring(0, 4)}</span>
              {movie.runtime > 0 && <span>{formatRuntime(movie.runtime)}</span>}
            </div>
            <p className="mt-6 max-w-3xl leading-7 text-[var(--color-text-secondary)]">{movie.overview}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowTrailer(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-gray-200"
              >
                <Play size={16} /> Play Trailer
              </button>
              <button
                type="button"
                onClick={() => toggleWatchlist.mutate(buildWatchlistPayload(movie, 'movie'))}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold hover:bg-white/20"
              >
                {inWatchlist ? <Check size={16} /> : <Plus size={16} />}
                {inWatchlist ? 'In My List' : 'My List'}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold hover:bg-white/20"
              >
                <Share2 size={16} /> Share
              </button>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">Genres</p>
                <p className="mt-1">{movie.genres?.map((g) => g.name).join(', ')}</p>
              </div>
              {director && (
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Director</p>
                  <p className="mt-1">{director.name}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">Languages</p>
                <p className="mt-1">{movie.spoken_languages?.map((l) => l.english_name).join(', ')}</p>
              </div>
            </div>

            {cast.length > 0 && (
              <div className="mt-8">
                <h2 className="text-lg font-semibold">Cast</h2>
                <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{cast.map((c) => c.name).join(', ')}</p>
              </div>
            )}
          </div>
        </motion.div>

        {recommendations.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold">Recommendations</h2>
            <div className="flex gap-4 overflow-x-auto pb-4">
              {recommendations.map((rec) => (
                <Link key={rec.id} to={`/movie/${rec.id}`} className="shrink-0">
                  <img
                    src={tmdbPoster(rec.poster_path)}
                    alt={getMediaTitle(rec)}
                    className="h-48 w-32 rounded-lg object-cover transition hover:scale-105"
                    loading="lazy"
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
