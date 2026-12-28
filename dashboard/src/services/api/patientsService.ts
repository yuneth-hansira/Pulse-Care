import { env } from '@/config/env';
import { ApiError, apiRequest } from '@/services/api/httpClient';
import { executeMockRequest } from '@/services/api/mockRuntime';
import {
  assertCanAccessClinicalPatient,
  getAuthorizedClinicalPatientIds,
} from '@/services/api/permissions';
import type { AdminPatientSummary, EntityId, Patient, Session } from '@/types';

/**
 * Returns clinical patient records the current user is authorised to view.
 * Administrators receive an empty list here and should use `getAdminPatientDirectory`.
 */
export async function getPatients(session: Session): Promise<Patient[]> {
  if (!env.useMockApi) {
    return apiRequest<Patient[]>('/patients');
  }

  return executeMockRequest((dataset) => {
    const allowedIds = new Set(getAuthorizedClinicalPatientIds(session, dataset));
    return dataset.patients.filter((patient) => allowedIds.has(patient.id));
  });
}

export async function getPatientById(session: Session, patientId: EntityId): Promise<Patient> {
  if (!env.useMockApi) {
    return apiRequest<Patient>(`/patients/${patientId}`);
  }

  return executeMockRequest((dataset) => {
    assertCanAccessClinicalPatient(session, patientId, dataset);
    const patient = dataset.patients.find((item) => item.id === patientId);
    if (!patient) {
      throw new ApiError('Patient not found.', 404, { code: 'NOT_FOUND' });
    }
    return patient;
  });
}

/**
 * Non-clinical patient directory for administrators (associations and device assignment only).
 */
export async function getAdminPatientDirectory(session: Session): Promise<AdminPatientSummary[]> {
  if (!env.useMockApi) {
    return apiRequest<AdminPatientSummary[]>('/admin/patients');
  }

  return executeMockRequest((dataset) => {
    if (session.role !== 'admin') {
      throw new ApiError('Administrator role is required.', 403, { code: 'ADMIN_ONLY' });
    }

    return dataset.patients.map((patient) => ({
      id: patient.id,
      userId: patient.userId,
      fullName: patient.fullName,
      assignedDoctorIds: [...patient.assignedDoctorIds],
      authorizedCaregiverIds: [...patient.authorizedCaregiverIds],
      deviceId: patient.deviceId,
    }));
  });
}
