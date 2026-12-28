import { Navigate } from 'react-router';
import { ROLE_DEFINITIONS } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useSession } from '../hooks/useSession';

/** Sends `/` to the signed-in user's dashboard, or to the login page. */
export function RootRedirect() {
  const { session } = useSession();
  const target = session ? ROLE_DEFINITIONS[session.role].homePath : ROUTES.login;
  return <Navigate to={target} replace />;
}
