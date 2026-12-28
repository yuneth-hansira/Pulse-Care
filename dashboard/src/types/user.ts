import type { EntityId, IanaTimeZone, IsoDateString, IsoDateTimeString } from './common';

/** The four roles supported by the dashboard. */
export type UserRole = 'patient' | 'doctor' | 'caregiver' | 'admin';

export type AccountStatus = 'active' | 'inactive' | 'pending_activation';

/** An account that can sign in to the dashboard. */
export interface User {
  id: EntityId;
  role: UserRole;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  accountStatus: AccountStatus;
  /** Used to display timestamps in the user's local time. */
  timeZone: IanaTimeZone;
  createdAt: IsoDateTimeString;
  lastLoginAt: IsoDateTimeString | null;
}

/** Clinical profile of a monitored patient (linked to a `User` account). */
export interface Patient {
  id: EntityId;
  userId: EntityId;
  fullName: string;
  dateOfBirth: IsoDateString;
  dischargeDate: IsoDateString | null;
  /** Patient's local time zone — used for schedules such as blood pressure reminders. */
  timeZone: IanaTimeZone;
  assignedDoctorIds: EntityId[];
  /** Caregivers the patient (or an administrator) has authorised. */
  authorizedCaregiverIds: EntityId[];
  /** Wearable currently assigned to the patient, if any. */
  deviceId: EntityId | null;
}

export interface Doctor {
  id: EntityId;
  userId: EntityId;
  fullName: string;
  specialty: string | null;
  assignedPatientIds: EntityId[];
}

export interface Caregiver {
  id: EntityId;
  userId: EntityId;
  fullName: string;
  /** Free text, e.g. "Daughter". */
  relationshipToPatient: string | null;
  /** Caregivers may only access patients listed here (enforced by the backend). */
  authorizedPatientIds: EntityId[];
}

/**
 * Minimal non-clinical patient summary visible to Administrators.
 * Omits date of birth, discharge notes, and all physiological measurements.
 */
export interface AdminPatientSummary {
  id: EntityId;
  userId: EntityId;
  fullName: string;
  assignedDoctorIds: EntityId[];
  authorizedCaregiverIds: EntityId[];
  deviceId: EntityId | null;
}
