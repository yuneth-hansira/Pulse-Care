import { createContext } from 'react';
import type { Session, UserRole } from '@/types';

export interface SessionContextValue {
  session: Session | null;
  /** Whether development-only role switching is enabled in this build. */
  devRoleSwitcherEnabled: boolean;
  /**
   * Development only: start a synthetic session for the chosen role.
   * Returns `null` when development role switching is disabled.
   */
  signInAsRole: (role: UserRole) => Session | null;
  signOut: () => void;
}

export const SessionContext = createContext<SessionContextValue | null>(null);
