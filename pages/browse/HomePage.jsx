import { lazy, Suspense, useState } from 'react';
import { HeroBanner } from '../../components/HeroBanner';
import { MovieRow } from '../../components/MovieRow';
import { ROW_CONFIG } from '../../utils/movie';
import { useAuth } from '../../hooks/useAuth';

const MovieDetails = lazy(() => import('../../components/MovieDetails'));

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const [selectedMovieId, setSelectedMovieId] = useState(null);

  return (
    <div className="text-white">
      <HeroBanner />

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        {isAuthenticated && (
          <MovieRow
            title="Continue Watching"
            rowKey="continue"
            subtitle="Pick up where you left off"
            variant="continue"
            onSelect={(item) => setSelectedMovieId(item.id)}
          />
        )}
        {ROW_CONFIG.map((row) => (
          <MovieRow
            key={row.title}
            title={row.title}
            rowKey={row.rowKey}
            genre={row.genre}
            subtitle={row.subtitle}
            onSelect={(item) => setSelectedMovieId(item.id)}
          />
        ))}
      </main>

      {selectedMovieId ? (
        <Suspense fallback={null}>
          <MovieDetails movieId={selectedMovieId} onClose={() => setSelectedMovieId(null)} />
        </Suspense>
      ) : null}
    </div>
  );
}
