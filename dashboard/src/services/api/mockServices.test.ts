import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PRIMARY_PATIENT_ID, SECONDARY_PATIENT_ID, TERTIARY_PATIENT_ID } from '@/mocks/dataset';
import { resetMockConfig, updateMockConfig } from '@/mocks/scenarios';
import { createDevSession } from '@/services/auth/devSession';
import { getBloodPressureSummary } from './bloodPressureService';
import { ApiError } from './httpClient';
import {
  getActivityReadings,
  getEcgRecordings,
  getHeartRateReadings,
  getPatientDeviceOverview,
} from './monitoringService';
import { getAlerts, getDevices, getSosEvents } from './notificationsService';
import { getAdminPatientDirectory, getPatientById, getPatients } from './patientsService';

describe('mock services, scenarios and role-based filtering', () => {
  beforeEach(() => {
    updateMockConfig({
      scenarioId: 'connected_recording',
      latencyMs: 0,
      simulateServerError: false,
    });
  });

  afterEach(() => {
    resetMockConfig();
  });

  it('restricts caregivers strictly to authorised patients and blocks raw ECG strips', async () => {
    const caregiver = createDevSession('caregiver');

    const patients = await getPatients(caregiver);
    expect(patients.map((item) => item.id)).toEqual([PRIMARY_PATIENT_ID]);

    const bp = await getBloodPressureSummary(caregiver, PRIMARY_PATIENT_ID);
    expect(bp.readings.length).toBeGreaterThan(0);

    await expect(getPatientById(caregiver, SECONDARY_PATIENT_ID)).rejects.toMatchObject({
      status: 403,
    });
    await expect(getHeartRateReadings(caregiver, SECONDARY_PATIENT_ID)).rejects.toBeInstanceOf(
      ApiError,
    );
    await expect(getEcgRecordings(caregiver, PRIMARY_PATIENT_ID)).rejects.toMatchObject({
      status: 403,
    });
  });

  it('restricts doctors to assigned patients only', async () => {
    const doctor = createDevSession('doctor');

    const patients = await getPatients(doctor);
    expect(patients.map((item) => item.id)).toEqual([PRIMARY_PATIENT_ID, SECONDARY_PATIENT_ID]);

    const ecg = await getEcgRecordings(doctor, PRIMARY_PATIENT_ID);
    expect(ecg.length).toBeGreaterThan(0);

    await expect(getPatientById(doctor, TERTIARY_PATIENT_ID)).rejects.toMatchObject({
      status: 403,
    });
  });

  it('prevents administrators from accessing sensitive clinical readings while allowing device/directory management', async () => {
    const admin = createDevSession('admin');

    expect(await getPatients(admin)).toEqual([]);
    const directory = await getAdminPatientDirectory(admin);
    expect(directory).toHaveLength(3);
    expect('dateOfBirth' in (directory[0] ?? {})).toBe(false);

    const devices = await getDevices(admin);
    expect(devices).toHaveLength(4);

    expect(await getSosEvents(admin)).toEqual([]);

    await expect(getHeartRateReadings(admin, PRIMARY_PATIENT_ID)).rejects.toMatchObject({
      status: 403,
    });
    await expect(getBloodPressureSummary(admin, PRIMARY_PATIENT_ID)).rejects.toMatchObject({
      status: 403,
    });
    await expect(getActivityReadings(admin, PRIMARY_PATIENT_ID)).rejects.toMatchObject({
      status: 403,
    });
    await expect(getEcgRecordings(admin, PRIMARY_PATIENT_ID)).rejects.toMatchObject({
      status: 403,
    });
  });

  it('reflects deterministic demonstration scenarios accurately', async () => {
    const patient = createDevSession('patient');
    const caregiver = createDevSession('caregiver');

    updateMockConfig({ scenarioId: 'electrode_disconnected' });
    const elecOverview = await getPatientDeviceOverview(patient, PRIMARY_PATIENT_ID);
    expect(elecOverview.electrodeStatus?.state).toBe('disconnected');
    expect(elecOverview.dataAvailability).toBe('unavailable');
    const hrElec = await getHeartRateReadings(patient, PRIMARY_PATIENT_ID);
    expect(hrElec[hrElec.length - 1]?.bpm).toBeNull();

    updateMockConfig({ scenarioId: 'missing_readings' });
    const hrGaps = await getHeartRateReadings(patient, PRIMARY_PATIENT_ID);
    expect(hrGaps.some((reading) => reading.bpm === null)).toBe(true);

    updateMockConfig({ scenarioId: 'overdue_bp' });
    const overdueBp = await getBloodPressureSummary(caregiver, PRIMARY_PATIENT_ID);
    expect(overdueBp.status).toBe('overdue');

    updateMockConfig({ scenarioId: 'pending_sos' });
    const sosEvents = await getSosEvents(caregiver);
    expect(sosEvents).toHaveLength(1);
    expect(sosEvents[0]?.isSimulated).toBe(true);
    const alerts = await getAlerts(caregiver);
    expect(alerts[0]?.type).toBe('sos');
  });

  it('supports controllable offline and server error simulation', async () => {
    const doctor = createDevSession('doctor');

    updateMockConfig({ scenarioId: 'internet_unavailable' });
    await expect(getPatients(doctor)).rejects.toMatchObject({ status: 0 });

    updateMockConfig({ scenarioId: 'connected_recording', simulateServerError: true });
    await expect(getPatients(doctor)).rejects.toMatchObject({ status: 503 });
  });
});
