import { z } from 'zod';
import { env } from '@/config/env';
import { USER_ROLES } from '@/constants/roles';
import { MOCK_USERS } from '@/mocks/users';
import type { Session, UserRole } from '@/types';

/**
 * DEVELOPMENT-ONLY session handling.
 *
 * Stores the selected demo role in `sessionStorage` (per browser tab, cleared when the
 * tab closes) so different roles can be tested in different tabs. No credentials or
 * tokens are stored. When development role switching is disabled, stored development
 * sessions are ignored and cannot be created.
 */
const STORAGE_KEY = 'pulse-care.dev-session';

// Storage content is untrusted (users can edit it), so validate it before use.
const devSessionSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(USER_ROLES),
  displayName: z.string().min(1),
  isDevelopmentSession: z.literal(true),
});

export function createDevSession(role: UserRole): Session {
  const user = MOCK_USERS[role];
  return {
    userId: user.id,
    role,
    displayName: user.fullName,
    isDevelopmentSession: true,
  };
}

export function readDevSession(isEnabled: boolean = env.enableDevRoleSwitcher): Session | null {
  if (!isEnabled) return null;

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const result = devSessionSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    // Malformed JSON or storage unavailable (e.g. privacy mode): treat as signed out.
    return null;
  }
}

export function writeDevSession(
  session: Session,
  isEnabled: boolean = env.enableDevRoleSwitcher,
): void {
  if (!isEnabled) return;

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage unavailable: the session will simply not survive a page reload.
  }
}

export function clearDevSession(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
}
