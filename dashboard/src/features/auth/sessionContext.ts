import { createContext } from 'react';
import type { Session, UserRole } from '@/types';

export interface SessionContextValue {
  session: Session | null;
  /** Development only: start a synthetic session for the chosen role. */
  signInAsRole: (role: UserRole) => Session;
  signOut: () => void;
}

export const SessionContext = createContext<SessionContextValue | null>(null);
