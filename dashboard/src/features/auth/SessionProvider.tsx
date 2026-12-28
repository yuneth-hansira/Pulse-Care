import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { env } from '@/config/env';
import {
  clearDevSession,
  createDevSession,
  readDevSession,
  writeDevSession,
} from '@/services/auth/devSession';
import type { Session, UserRole } from '@/types';
import { SessionContext, type SessionContextValue } from './sessionContext';

interface SessionProviderProps {
  children: ReactNode;
  /** Defaults to `env.enableDevRoleSwitcher`; overrideable in tests. */
  allowDevRoleSwitcher?: boolean;
}

export function SessionProvider({
  children,
  allowDevRoleSwitcher = env.enableDevRoleSwitcher,
}: SessionProviderProps) {
  // Ignore any persisted development session when dev role switching is disabled.
  const [session, setSession] = useState<Session | null>(() =>
    readDevSession(allowDevRoleSwitcher),
  );

  const signInAsRole = useCallback(
    (role: UserRole): Session | null => {
      if (!allowDevRoleSwitcher) return null;
      const next = createDevSession(role);
      writeDevSession(next, allowDevRoleSwitcher);
      setSession(next);
      return next;
    },
    [allowDevRoleSwitcher],
  );

  const signOut = useCallback(() => {
    clearDevSession();
    setSession(null);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      devRoleSwitcherEnabled: allowDevRoleSwitcher,
      signInAsRole,
      signOut,
    }),
    [session, allowDevRoleSwitcher, signInAsRole, signOut],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
