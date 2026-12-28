import { useLocation } from '../hooks/useLocation.js';
import { Navigate } from './Navigate.js';
import { Outlet } from './Outlet.js';

/**
 * Guards a route or layout behind a boolean `isAllowed` condition.
 * Redirects to `redirectTo` (preserving `state.from`) when not allowed.
 */
export function ProtectedRoute({ isAllowed, redirectTo = '/login', replace = true, children }) {
  const location = useLocation();

  if (!isAllowed) {
    return <Navigate to={redirectTo} replace={replace} state={{ from: location }} />;
  }

  return children ?? <Outlet />;
}
