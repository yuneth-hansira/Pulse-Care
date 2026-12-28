import type { ScenarioDataset } from '@/mocks/dataset';
import { ApiError } from '@/services/api/httpClient';
import type { EntityId, Session } from '@/types';

/**
 * Simulated backend authorisation helpers.
 *
 * Mirrors the access rules that the real FastAPI backend MUST enforce:
 * - Patients can access only their own data.
 * - Caregivers can access only patients they are explicitly authorised to support.
 * - Doctors can access only their assigned patients.
 * - Administrators have minimal access to clinical information (blocked from
 *   physiological readings, ECG strips, and blood pressure measurements).
 */
export function getAuthorizedClinicalPatientIds(
  session: Session,
  dataset: ScenarioDataset,
): EntityId[] {
  switch (session.role) {
    case 'patient': {
      const own = dataset.patients.find((patient) => patient.userId === session.userId);
      return own ? [own.id] : [];
    }
    case 'doctor': {
      const doctor = dataset.doctors.find((doc) => doc.userId === session.userId);
      return doctor ? [...doctor.assignedPatientIds] : [];
    }
    case 'caregiver': {
      const caregiver = dataset.caregivers.find((cg) => cg.userId === session.userId);
      return caregiver ? [...caregiver.authorizedPatientIds] : [];
    }
    case 'admin':
      // Administrators do not have clinical patient access.
      return [];
  }
}

export function assertCanAccessClinicalPatient(
  session: Session,
  patientId: EntityId,
  dataset: ScenarioDataset,
): void {
  if (session.role === 'admin') {
    throw new ApiError(
      'Administrators are not permitted to access sensitive clinical measurements.',
      403,
      { code: 'ADMIN_CLINICAL_ACCESS_DENIED' },
    );
  }

  const allowed = getAuthorizedClinicalPatientIds(session, dataset);
  if (!allowed.includes(patientId)) {
    throw new ApiError('You are not authorised to access this patient record.', 403, {
      code: 'PATIENT_ACCESS_DENIED',
    });
  }
}

export function assertCanReviewEcgRecordings(
  session: Session,
  patientId: EntityId,
  dataset: ScenarioDataset,
): void {
  if (session.role === 'caregiver') {
    throw new ApiError(
      'Caregivers receive simplified monitoring status rather than full ECG recording strips.',
      403,
      { code: 'ECG_CLINICAL_RESTRICTED' },
    );
  }

  assertCanAccessClinicalPatient(session, patientId, dataset);
}
