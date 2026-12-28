import { ROUTES } from '@/constants/routes';
import type { UserRole } from '@/types';

export const USER_ROLES = [
  'patient',
  'doctor',
  'caregiver',
  'admin',
] as const satisfies readonly UserRole[];

export interface RoleDefinition {
  role: UserRole;
  /** Human-readable name shown in the UI. */
  label: string;
  /** Landing page after sign-in. */
  homePath: string;
  /** Short description of what this role can do (used on the login page). */
  description: string;
}

/**
 * Role metadata used for navigation and the development role selector.
 * Permissions shown here are descriptive only; the backend enforces access.
 */
export const ROLE_DEFINITIONS: Record<UserRole, RoleDefinition> = {
  patient: {
    role: 'patient',
    label: 'Patient',
    homePath: ROUTES.patient,
    description: 'View your heart rate, device status, warnings and request assistance.',
  },
  doctor: {
    role: 'doctor',
    label: 'Doctor',
    homePath: ROUTES.doctor,
    description: 'Review assigned patients, recordings, alerts and monitoring schedules.',
  },
  caregiver: {
    role: 'caregiver',
    label: 'Caregiver',
    homePath: ROUTES.caregiver,
    description: 'Support authorised patients, record blood pressure and respond to alerts.',
  },
  admin: {
    role: 'admin',
    label: 'Administrator',
    homePath: ROUTES.admin,
    description: 'Manage users, devices, associations and system configuration.',
  },
};
