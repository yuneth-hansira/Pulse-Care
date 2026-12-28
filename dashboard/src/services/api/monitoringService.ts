import { env } from '@/config/env';
import { apiRequest } from '@/services/api/httpClient';
import { executeMockRequest } from '@/services/api/mockRuntime';
import {
  assertCanAccessClinicalPatient,
  assertCanReviewEcgRecordings,
} from '@/services/api/permissions';
import type {
  ActivityReading,
  DataAvailability,
  Device,
  DeviceEvent,
  EcgRecording,
  ElectrodeStatus,
  EntityId,
  HeartRateReading,
  Session,
  SignalQuality,
} from '@/types';

export interface PatientDeviceOverview {
  device: Device | null;
  electrodeStatus: ElectrodeStatus | null;
  signalQuality: SignalQuality | null;
  dataAvailability: DataAvailability;
  lowBattery: boolean;
  recentEvents: DeviceEvent[];
}

export async function getHeartRateReadings(
  session: Session,
  patientId: EntityId,
): Promise<HeartRateReading[]> {
  if (!env.useMockApi) {
    return apiRequest<HeartRateReading[]>(`/patients/${patientId}/heart-rate`);
  }

  return executeMockRequest((dataset) => {
    assertCanAccessClinicalPatient(session, patientId, dataset);
    return dataset.heartRateReadings.filter((reading) => reading.patientId === patientId);
  });
}

export async function getActivityReadings(
  session: Session,
  patientId: EntityId,
): Promise<ActivityReading[]> {
  if (!env.useMockApi) {
    return apiRequest<ActivityReading[]>(`/patients/${patientId}/activity`);
  }

  return executeMockRequest((dataset) => {
    assertCanAccessClinicalPatient(session, patientId, dataset);
    return dataset.activityReadings.filter((reading) => reading.patientId === patientId);
  });
}

export async function getEcgRecordings(
  session: Session,
  patientId: EntityId,
): Promise<EcgRecording[]> {
  if (!env.useMockApi) {
    return apiRequest<EcgRecording[]>(`/patients/${patientId}/ecg-recordings`);
  }

  return executeMockRequest((dataset) => {
    assertCanReviewEcgRecordings(session, patientId, dataset);
    return dataset.ecgRecordings.filter((recording) => recording.patientId === patientId);
  });
}

export async function getPatientDeviceOverview(
  session: Session,
  patientId: EntityId,
): Promise<PatientDeviceOverview> {
  if (!env.useMockApi) {
    return apiRequest<PatientDeviceOverview>(`/patients/${patientId}/device-status`);
  }

  return executeMockRequest((dataset) => {
    assertCanAccessClinicalPatient(session, patientId, dataset);
    const patient = dataset.patients.find((item) => item.id === patientId);
    const device = patient?.deviceId
      ? (dataset.devices.find((item) => item.id === patient.deviceId) ?? null)
      : null;

    if (!device) {
      return {
        device: null,
        electrodeStatus: null,
        signalQuality: null,
        dataAvailability: 'unavailable',
        lowBattery: false,
        recentEvents: [],
      };
    }

    const isPrimary = patientId === 'pat-001';
    return {
      device,
      electrodeStatus: dataset.electrodeStatusByDevice[device.id] ?? null,
      signalQuality: dataset.signalQualityByDevice[device.id] ?? null,
      dataAvailability: isPrimary
        ? dataset.primaryDataAvailability
        : device.connectionStatus === 'connected'
          ? 'available'
          : 'stale',
      lowBattery: isPrimary ? dataset.primaryLowBattery : (device.batteryLevelPercent ?? 100) < 20,
      recentEvents: dataset.deviceEvents.filter((event) => event.deviceId === device.id),
    };
  });
}
