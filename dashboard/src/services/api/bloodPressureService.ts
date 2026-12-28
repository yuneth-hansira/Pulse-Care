import { env } from '@/config/env';
import { apiRequest } from '@/services/api/httpClient';
import { executeMockRequest } from '@/services/api/mockRuntime';
import { assertCanAccessClinicalPatient } from '@/services/api/permissions';
import type {
  BloodPressureReading,
  BloodPressureSchedule,
  BloodPressureScheduleStatus,
  EntityId,
  IsoDateTimeString,
  Session,
} from '@/types';

export interface BloodPressureSummary {
  readings: BloodPressureReading[];
  schedule: BloodPressureSchedule | null;
  status: BloodPressureScheduleStatus;
  nextScheduledAt: IsoDateTimeString | null;
}

export async function getBloodPressureSummary(
  session: Session,
  patientId: EntityId,
): Promise<BloodPressureSummary> {
  if (!env.useMockApi) {
    return apiRequest<BloodPressureSummary>(`/patients/${patientId}/blood-pressure`);
  }

  return executeMockRequest((dataset) => {
    assertCanAccessClinicalPatient(session, patientId, dataset);
    const readings = dataset.bloodPressureReadings.filter((item) => item.patientId === patientId);
    const schedule =
      dataset.bloodPressureSchedules.find((item) => item.patientId === patientId) ?? null;

    if (!schedule) {
      return {
        readings,
        schedule: null,
        status: 'not_configured',
        nextScheduledAt: null,
      };
    }

    if (patientId === 'pat-001') {
      return {
        readings,
        schedule,
        status: dataset.primaryBpScheduleStatus,
        nextScheduledAt: dataset.primaryNextBpScheduledAt,
      };
    }

    return {
      readings,
      schedule,
      status: 'upcoming',
      nextScheduledAt: '2026-12-28T20:00:00+05:30',
    };
  });
}
