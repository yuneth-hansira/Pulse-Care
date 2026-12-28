import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { SessionProvider } from '@/features/auth/SessionProvider';
import { createQueryClient } from './queryClient';

interface AppProvidersProps {
  children: ReactNode;
  /** Inject a client in tests; the app creates its own by default. */
  queryClient?: QueryClient;
  /** Override dev role switcher availability in tests. */
  allowDevRoleSwitcher?: boolean;
}

/** Global React context providers shared by the app and the test utilities. */
export function AppProviders({ children, queryClient, allowDevRoleSwitcher }: AppProvidersProps) {
  const [client] = useState(() => queryClient ?? createQueryClient());

  return (
    <QueryClientProvider client={client}>
      <SessionProvider allowDevRoleSwitcher={allowDevRoleSwitcher}>{children}</SessionProvider>
    </QueryClientProvider>
  );
}
