import { Navigate, useLocation } from 'react-router-dom';
import { Loader } from '../ui/Loader';
import { useAuth } from '../hooks/useAuth';

/**
 * Redirects unauthenticated users to login.
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--color-bg)]">
        <Loader size="xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
