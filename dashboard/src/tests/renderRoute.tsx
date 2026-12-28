import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AppProviders } from '@/app/providers';
import { routes } from '@/app/router';
import { createDevSession, writeDevSession } from '@/services/auth/devSession';
import type { UserRole } from '@/types';

interface RenderRouteOptions {
  /** Start the test already signed in with this development role. */
  signedInAs?: UserRole;
}

/**
 * Renders the real application routes at `path` using an in-memory router,
 * so tests exercise the same guards, layouts and pages as the browser.
 */
export function renderRoute(path: string, { signedInAs }: RenderRouteOptions = {}) {
  if (signedInAs) writeDevSession(createDevSession(signedInAs));

  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const user = userEvent.setup();

  const utils = render(
    <AppProviders queryClient={queryClient}>
      <RouterProvider router={router} />
    </AppProviders>,
  );

  return { ...utils, router, user };
}
