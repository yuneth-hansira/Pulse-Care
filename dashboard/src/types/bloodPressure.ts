import type { EntityId, IanaTimeZone, IsoDateString, IsoDateTimeString } from './common';
import type { UserRole } from './user';

/**
 * A blood pressure measurement taken with an EXTERNAL monitor and entered manually.
 */
export interface BloodPressureReading {
  id: EntityId;
  patientId: EntityId;
  systolicMmHg: number;
  diastolicMmHg: number;
  /** When the measurement was actually taken (may differ from when it was entered). */
  measuredAt: IsoDateTimeString;
  /** When the entry was saved. */
  recordedAt: IsoDateTimeString;
  recordedByUserId: EntityId;
  recordedByRole: UserRole;
  source: 'manual_entry';
  notes: string | null;
}

/**
 * Clinician-defined schedule rule. No default or universal interval is assumed —
 * a patient without a configured schedule is in the `not_configured` state.
 */
export type BloodPressureScheduleRule =
  | {
      type: 'interval';
      /** Interval between measurements, chosen by the clinician. */
      intervalMinutes: number;
      /** First scheduled measurement; later ones follow at the interval. */
      anchorAt: IsoDateTimeString;
    }
  | {
      type: 'daily_times';
      /** Local times of day in the schedule's time zone, `HH:mm`. */
      timesOfDay: string[];
    };

export interface BloodPressureSchedule {
  id: EntityId;
  patientId: EntityId;
  rule: BloodPressureScheduleRule;
  /** Time zone used to interpret the rule (normally the patient's). */
  timeZone: IanaTimeZone;
  /** Clinician-defined window after the due time before a measurement becomes overdue. */
  overdueAfterMinutes: number;
  startsOn: IsoDateString;
  endsOn: IsoDateString | null;
  configuredByDoctorId: EntityId;
  updatedAt: IsoDateTimeString;
}

/** Display state of the next scheduled measurement. */
export type BloodPressureScheduleStatus =
  'not_configured' | 'upcoming' | 'due' | 'overdue' | 'completed';
