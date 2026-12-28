import { QueryClient } from '@tanstack/react-query';

/**
 * Creates the TanStack Query client that caches server (and mock) data.
 * A factory is used so tests can create an isolated client per test.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Treat data as fresh for 30 s before refetching in the background.
        staleTime: 30_000,
        retry: 1,
      },
    },
  });
}
