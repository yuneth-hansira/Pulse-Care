import type { MockScenarioId } from '@/mocks/scenarios';
import type { EntityId, UserRole } from '@/types';

/**
 * Central TanStack Query key factory.
 * Includes the active mock scenario and user role/id so cache entries stay isolated
 * when switching roles or demo scenarios.
 */
export const queryKeys = {
  patients: (role: UserRole, userId: EntityId, scenario: MockScenarioId) =>
    ['patients', role, userId, scenario] as const,
  adminPatientDirectory: (userId: EntityId, scenario: MockScenarioId) =>
    ['admin-patients', userId, scenario] as const,
  heartRate: (patientId: EntityId, role: UserRole, scenario: MockScenarioId) =>
    ['heart-rate', patientId, role, scenario] as const,
  activity: (patientId: EntityId, role: UserRole, scenario: MockScenarioId) =>
    ['activity', patientId, role, scenario] as const,
  ecgRecordings: (patientId: EntityId, role: UserRole, scenario: MockScenarioId) =>
    ['ecg-recordings', patientId, role, scenario] as const,
  deviceOverview: (patientId: EntityId, role: UserRole, scenario: MockScenarioId) =>
    ['device-overview', patientId, role, scenario] as const,
  bloodPressure: (patientId: EntityId, role: UserRole, scenario: MockScenarioId) =>
    ['blood-pressure', patientId, role, scenario] as const,
  notifications: (userId: EntityId, scenario: MockScenarioId) =>
    ['notifications', userId, scenario] as const,
  alerts: (role: UserRole, userId: EntityId, scenario: MockScenarioId) =>
    ['alerts', role, userId, scenario] as const,
  sosEvents: (role: UserRole, userId: EntityId, scenario: MockScenarioId) =>
    ['sos-events', role, userId, scenario] as const,
  devices: (role: UserRole, userId: EntityId, scenario: MockScenarioId) =>
    ['devices', role, userId, scenario] as const,
};
