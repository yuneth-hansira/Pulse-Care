import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { ROUTES } from '@/constants/routes';

/** Fallback shown when a route throws while rendering or loading. */
export function RouteErrorPage() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'An unexpected error occurred.';

  if (import.meta.env.DEV) console.error(error);

  return (
    <main
      role="alert"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center"
    >
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="max-w-md text-fg-muted">{message}</p>
      <Link
        to={ROUTES.root}
        className="inline-flex min-h-11 items-center rounded-control bg-primary px-5 font-medium text-white hover:bg-primary-hover"
      >
        Return to dashboard
      </Link>
    </main>
  );
}
