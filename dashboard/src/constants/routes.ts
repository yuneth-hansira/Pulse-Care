/**
 * Central route path definitions. Use these constants instead of string literals
 * so that renaming a route only requires one change.
 */
export const ROUTES = {
  root: '/',
  login: '/login',
  patient: '/patient',
  doctor: '/doctor',
  caregiver: '/caregiver',
  admin: '/admin',
  /** Development-only component & scenario showcase (excluded from production builds). */
  devUi: '/dev/ui',
} as const;

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES];
