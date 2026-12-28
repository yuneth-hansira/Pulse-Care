import type { EntityId } from './common';
import type { UserRole } from './user';

/**
 * Frontend session information.
 *
 * Phase 1 uses a development-only synthetic session (no credentials).
 * Route protection based on this is a navigation/UX convenience only —
 * real authorisation MUST be enforced by the backend.
 */
export interface Session {
  userId: EntityId;
  role: UserRole;
  displayName: string;
  /** `true` while using the development role selector instead of real authentication. */
  isDevelopmentSession: boolean;
}
