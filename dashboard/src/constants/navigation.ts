import { Activity, HeartPulse, LayoutDashboard, type LucideIcon, Users } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import type { UserRole } from '@/types';

export interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

/**
 * Navigation entries per role. Phase 1 only contains the overview page;
 * new pages are added here as each dashboard is implemented.
 */
export const NAVIGATION_BY_ROLE: Record<UserRole, NavigationItem[]> = {
  patient: [{ label: 'My health', path: ROUTES.patient, icon: HeartPulse }],
  doctor: [{ label: 'Patients', path: ROUTES.doctor, icon: Users }],
  caregiver: [{ label: 'Overview', path: ROUTES.caregiver, icon: Activity }],
  admin: [{ label: 'System overview', path: ROUTES.admin, icon: LayoutDashboard }],
};
