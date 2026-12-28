import { Link } from 'react-router';
import { ROUTES } from '@/constants/routes';

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="max-w-md text-fg-muted">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        to={ROUTES.root}
        className="inline-flex min-h-11 items-center rounded-control bg-primary px-5 font-medium text-white hover:bg-primary-hover"
      >
        Go to my dashboard
      </Link>
    </main>
  );
}
