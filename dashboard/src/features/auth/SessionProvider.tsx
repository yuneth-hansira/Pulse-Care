import { type ReactNode, useCallback, useMemo, useState } from 'react';
import {
  clearDevSession,
  createDevSession,
  readDevSession,
  writeDevSession,
} from '@/services/auth/devSession';
import type { Session, UserRole } from '@/types';
import { SessionContext, type SessionContextValue } from './sessionContext';

export function SessionProvider({ children }: { children: ReactNode }) {
  // Lazy initial state: read storage once on first render.
  const [session, setSession] = useState<Session | null>(() => readDevSession());

  const signInAsRole = useCallback((role: UserRole) => {
    const next = createDevSession(role);
    writeDevSession(next);
    setSession(next);
    return next;
  }, []);

  const signOut = useCallback(() => {
    clearDevSession();
    setSession(null);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({ session, signInAsRole, signOut }),
    [session, signInAsRole, signOut],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
