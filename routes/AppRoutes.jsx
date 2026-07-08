import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Loader } from '../ui/Loader';
import { MainLayout } from '../layouts/MainLayout';
import { ProtectedRoute } from './ProtectedRoute';

const HomePage = lazy(() =>
  import('../pages/browse/HomePage').then((m) => ({ default: m.HomePage })),
);
const SearchPage = lazy(() =>
  import('../pages/browse/SearchPage').then((m) => ({ default: m.SearchPage })),
);
const ProfilePage = lazy(() =>
  import('../pages/browse/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const AuthPage = lazy(() =>
  import('../pages/browse/AuthPage').then((m) => ({ default: m.AuthPage })),
);
const MovieDetailsPage = lazy(() =>
  import('../pages/browse/MovieDetailsPage').then((m) => ({ default: m.MovieDetailsPage })),
);
const WatchlistPage = lazy(() =>
  import('../pages/browse/WatchlistPage').then((m) => ({ default: m.WatchlistPage })),
);
const SettingsPage = lazy(() =>
  import('../pages/browse/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const NotFoundPage = lazy(() =>
  import('../pages/browse/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center">
      <Loader size="xl" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/movie/:id" element={<MovieDetailsPage />} />
          <Route path="/tv" element={<HomePage />} />
          <Route path="/movies" element={<HomePage />} />
          <Route path="/new" element={<HomePage />} />
          <Route path="/my-list" element={<ProtectedRoute><WatchlistPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        </Route>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
