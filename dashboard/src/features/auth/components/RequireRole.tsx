import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { ROLE_DEFINITIONS } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import type { UserRole } from '@/types';
import { useSession } from '../hooks/useSession';

interface RequireRoleProps {
  role: UserRole;
  children: ReactNode;
}

/**
 * Navigation guard for role dashboards.
 *
 * - Not signed in  -> redirect to /login.
 * - Different role -> redirect to that user's own dashboard.
 *
 * This only improves navigation/UX. Real authorisation MUST be enforced by the backend.
 */
export function RequireRole({ role, children }: RequireRoleProps) {
  const { session } = useSession();
  const location = useLocation();

  if (session === null) {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;
  }

  if (session.role !== role) {
    return <Navigate to={ROLE_DEFINITIONS[session.role].homePath} replace />;
  }

  return children;
}
