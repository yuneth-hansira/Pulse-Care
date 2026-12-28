import type {
  ActivityReading,
  Alert,
  BloodPressureReading,
  BloodPressureSchedule,
  BloodPressureScheduleStatus,
  Caregiver,
  DataAvailability,
  Device,
  DeviceEvent,
  Doctor,
  EcgRecording,
  ElectrodeStatus,
  HeartRateReading,
  IsoDateTimeString,
  Notification,
  Patient,
  SignalQuality,
  SosEvent,
} from '@/types';
import type { MockScenarioId } from './scenarios';

/**
 * Deterministic reference timestamp in Sri Lanka time (`Asia/Colombo`, UTC+05:30).
 * Anchoring all mock timestamps to this constant keeps renders and tests deterministic.
 */
export const MOCK_REFERENCE_TIME: IsoDateTimeString = '2026-12-28T10:30:00+05:30';
export const MOCK_REFERENCE_DATE = new Date(MOCK_REFERENCE_TIME);

export const PRIMARY_PATIENT_ID = 'pat-001';
export const SECONDARY_PATIENT_ID = 'pat-002';
export const TERTIARY_PATIENT_ID = 'pat-003';

export const MOCK_PATIENTS: readonly Patient[] = [
  {
    id: PRIMARY_PATIENT_ID,
    userId: 'usr-patient-001',
    fullName: 'Sunil Jayasinghe',
    dateOfBirth: '1958-04-14',
    dischargeDate: '2026-12-18',
    timeZone: 'Asia/Colombo',
    assignedDoctorIds: ['doc-001'],
    authorizedCaregiverIds: ['cg-001'],
    deviceId: 'dev-001',
  },
  {
    id: SECONDARY_PATIENT_ID,
    userId: 'usr-patient-002',
    fullName: 'Nimal Perera',
    dateOfBirth: '1963-09-22',
    dischargeDate: '2026-12-21',
    timeZone: 'Asia/Colombo',
    assignedDoctorIds: ['doc-001'],
    authorizedCaregiverIds: ['cg-002'],
    deviceId: 'dev-002',
  },
  {
    id: TERTIARY_PATIENT_ID,
    userId: 'usr-patient-003',
    fullName: 'Malini Bandara',
    dateOfBirth: '1954-01-08',
    dischargeDate: '2026-12-24',
    timeZone: 'Asia/Colombo',
    assignedDoctorIds: ['doc-002'],
    authorizedCaregiverIds: [],
    deviceId: 'dev-003',
  },
];

export const MOCK_DOCTORS: readonly Doctor[] = [
  {
    id: 'doc-001',
    userId: 'usr-doctor-001',
    fullName: 'Dr. Anjali Fernando',
    specialty: 'Cardiology',
    assignedPatientIds: [PRIMARY_PATIENT_ID, SECONDARY_PATIENT_ID],
  },
  {
    id: 'doc-002',
    userId: 'usr-doctor-002',
    fullName: 'Dr. Ruwan Wickramasinghe',
    specialty: 'Internal Medicine',
    assignedPatientIds: [TERTIARY_PATIENT_ID],
  },
];

export const MOCK_CAREGIVERS: readonly Caregiver[] = [
  {
    id: 'cg-001',
    userId: 'usr-caregiver-001',
    fullName: 'Kamala Jayasinghe',
    relationshipToPatient: 'Spouse',
    authorizedPatientIds: [PRIMARY_PATIENT_ID],
  },
  {
    id: 'cg-002',
    userId: 'usr-caregiver-002',
    fullName: 'Dilshan Perera',
    relationshipToPatient: 'Son',
    authorizedPatientIds: [SECONDARY_PATIENT_ID],
  },
];

const BASE_DEVICES: readonly Device[] = [
  {
    id: 'dev-001',
    serialNumber: 'PC-2026-001',
    firmwareVersion: '1.4.2',
    registrationStatus: 'assigned',
    assignedPatientId: PRIMARY_PATIENT_ID,
    connectionStatus: 'connected',
    batteryLevelPercent: 82,
    lastSeenAt: '2026-12-28T10:28:00+05:30',
    lastSyncAt: '2026-12-28T10:25:00+05:30',
  },
  {
    id: 'dev-002',
    serialNumber: 'PC-2026-002',
    firmwareVersion: '1.4.2',
    registrationStatus: 'assigned',
    assignedPatientId: SECONDARY_PATIENT_ID,
    connectionStatus: 'connected',
    batteryLevelPercent: 64,
    lastSeenAt: '2026-12-28T10:26:00+05:30',
    lastSyncAt: '2026-12-28T10:20:00+05:30',
  },
  {
    id: 'dev-003',
    serialNumber: 'PC-2026-003',
    firmwareVersion: '1.4.1',
    registrationStatus: 'assigned',
    assignedPatientId: TERTIARY_PATIENT_ID,
    connectionStatus: 'disconnected',
    batteryLevelPercent: 41,
    lastSeenAt: '2026-12-28T07:10:00+05:30',
    lastSyncAt: '2026-12-28T07:05:00+05:30',
  },
  {
    id: 'dev-004',
    serialNumber: 'PC-2026-004',
    firmwareVersion: '1.4.2',
    registrationStatus: 'registered',
    assignedPatientId: null,
    connectionStatus: 'unknown',
    batteryLevelPercent: null,
    lastSeenAt: null,
    lastSyncAt: null,
  },
];

const BASE_HEART_RATE_READINGS: readonly HeartRateReading[] = [
  {
    id: 'hr-001',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T06:00:00+05:30',
    bpm: 68,
    signalQuality: 'good',
  },
  {
    id: 'hr-002',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T06:45:00+05:30',
    bpm: 71,
    signalQuality: 'good',
  },
  {
    id: 'hr-003',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T07:30:00+05:30',
    bpm: 76,
    signalQuality: 'good',
  },
  {
    id: 'hr-004',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T08:15:00+05:30',
    bpm: 81,
    signalQuality: 'acceptable',
  },
  {
    id: 'hr-005',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T09:00:00+05:30',
    bpm: 74,
    signalQuality: 'good',
  },
  {
    id: 'hr-006',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T09:45:00+05:30',
    bpm: 72,
    signalQuality: 'good',
  },
  {
    id: 'hr-007',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T10:28:00+05:30',
    bpm: 73,
    signalQuality: 'good',
  },
  {
    id: 'hr-101',
    patientId: SECONDARY_PATIENT_ID,
    deviceId: 'dev-002',
    recordedAt: '2026-12-28T08:00:00+05:30',
    bpm: 79,
    signalQuality: 'good',
  },
  {
    id: 'hr-102',
    patientId: SECONDARY_PATIENT_ID,
    deviceId: 'dev-002',
    recordedAt: '2026-12-28T09:30:00+05:30',
    bpm: 84,
    signalQuality: 'acceptable',
  },
  {
    id: 'hr-103',
    patientId: SECONDARY_PATIENT_ID,
    deviceId: 'dev-002',
    recordedAt: '2026-12-28T10:26:00+05:30',
    bpm: 77,
    signalQuality: 'good',
  },
  {
    id: 'hr-201',
    patientId: TERTIARY_PATIENT_ID,
    deviceId: 'dev-003',
    recordedAt: '2026-12-28T07:05:00+05:30',
    bpm: 70,
    signalQuality: 'good',
  },
];

const BASE_ACTIVITY_READINGS: readonly ActivityReading[] = [
  {
    id: 'act-001',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T06:00:00+05:30',
    steps: 120,
    activityLevel: 'rest',
  },
  {
    id: 'act-002',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T07:00:00+05:30',
    steps: 460,
    activityLevel: 'light',
  },
  {
    id: 'act-003',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T08:00:00+05:30',
    steps: 780,
    activityLevel: 'moderate',
  },
  {
    id: 'act-004',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T09:00:00+05:30',
    steps: 310,
    activityLevel: 'light',
  },
  {
    id: 'act-005',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    recordedAt: '2026-12-28T10:00:00+05:30',
    steps: 240,
    activityLevel: 'light',
  },
  {
    id: 'act-101',
    patientId: SECONDARY_PATIENT_ID,
    deviceId: 'dev-002',
    recordedAt: '2026-12-28T08:00:00+05:30',
    steps: 520,
    activityLevel: 'light',
  },
  {
    id: 'act-102',
    patientId: SECONDARY_PATIENT_ID,
    deviceId: 'dev-002',
    recordedAt: '2026-12-28T09:00:00+05:30',
    steps: 340,
    activityLevel: 'light',
  },
];

const BASE_ECG_RECORDINGS: readonly EcgRecording[] = [
  {
    id: 'ecg-001',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    startedAt: '2026-12-28T07:30:00+05:30',
    endedAt: '2026-12-28T07:31:00+05:30',
    sampleRateHz: 250,
    leadConfiguration: 'single_lead',
    trigger: 'scheduled',
    signalQuality: 'good',
    motionInterferenceDetected: false,
    syncStatus: 'synced',
    waveformUrl: null,
  },
  {
    id: 'ecg-002',
    patientId: PRIMARY_PATIENT_ID,
    deviceId: 'dev-001',
    startedAt: '2026-12-28T09:45:00+05:30',
    endedAt: '2026-12-28T09:46:00+05:30',
    sampleRateHz: 250,
    leadConfiguration: 'single_lead',
    trigger: 'patient_initiated',
    signalQuality: 'acceptable',
    motionInterferenceDetected: false,
    syncStatus: 'synced',
    waveformUrl: null,
  },
  {
    id: 'ecg-101',
    patientId: SECONDARY_PATIENT_ID,
    deviceId: 'dev-002',
    startedAt: '2026-12-28T09:30:00+05:30',
    endedAt: '2026-12-28T09:31:00+05:30',
    sampleRateHz: 250,
    leadConfiguration: 'single_lead',
    trigger: 'device_flagged_event',
    signalQuality: 'acceptable',
    motionInterferenceDetected: true,
    syncStatus: 'synced',
    waveformUrl: null,
  },
];

const BASE_BP_READINGS: readonly BloodPressureReading[] = [
  {
    id: 'bp-001',
    patientId: PRIMARY_PATIENT_ID,
    systolicMmHg: 126,
    diastolicMmHg: 80,
    measuredAt: '2026-12-26T08:10:00+05:30',
    recordedAt: '2026-12-26T08:14:00+05:30',
    recordedByUserId: 'usr-caregiver-001',
    recordedByRole: 'caregiver',
    source: 'manual_entry',
    notes: 'Measured seated after 5 minutes rest.',
  },
  {
    id: 'bp-002',
    patientId: PRIMARY_PATIENT_ID,
    systolicMmHg: 128,
    diastolicMmHg: 82,
    measuredAt: '2026-12-26T19:45:00+05:30',
    recordedAt: '2026-12-26T19:48:00+05:30',
    recordedByUserId: 'usr-caregiver-001',
    recordedByRole: 'caregiver',
    source: 'manual_entry',
    notes: null,
  },
  {
    id: 'bp-003',
    patientId: PRIMARY_PATIENT_ID,
    systolicMmHg: 124,
    diastolicMmHg: 78,
    measuredAt: '2026-12-27T08:05:00+05:30',
    recordedAt: '2026-12-27T08:09:00+05:30',
    recordedByUserId: 'usr-caregiver-001',
    recordedByRole: 'caregiver',
    source: 'manual_entry',
    notes: 'Morning check before breakfast.',
  },
  {
    id: 'bp-004',
    patientId: PRIMARY_PATIENT_ID,
    systolicMmHg: 122,
    diastolicMmHg: 79,
    measuredAt: '2026-12-27T20:00:00+05:30',
    recordedAt: '2026-12-27T20:05:00+05:30',
    recordedByUserId: 'usr-caregiver-001',
    recordedByRole: 'caregiver',
    source: 'manual_entry',
    notes: null,
  },
  {
    id: 'bp-005',
    patientId: PRIMARY_PATIENT_ID,
    systolicMmHg: 125,
    diastolicMmHg: 77,
    measuredAt: '2026-12-28T08:00:00+05:30',
    recordedAt: '2026-12-28T08:04:00+05:30',
    recordedByUserId: 'usr-caregiver-001',
    recordedByRole: 'caregiver',
    source: 'manual_entry',
    notes: 'Left arm reading, resting.',
  },
  {
    id: 'bp-101',
    patientId: SECONDARY_PATIENT_ID,
    systolicMmHg: 132,
    diastolicMmHg: 84,
    measuredAt: '2026-12-28T07:45:00+05:30',
    recordedAt: '2026-12-28T07:50:00+05:30',
    recordedByUserId: 'usr-caregiver-002',
    recordedByRole: 'caregiver',
    source: 'manual_entry',
    notes: null,
  },
];

const BASE_BP_SCHEDULES: readonly BloodPressureSchedule[] = [
  {
    id: 'bps-001',
    patientId: PRIMARY_PATIENT_ID,
    rule: { type: 'daily_times', timesOfDay: ['08:00', '20:00'] },
    timeZone: 'Asia/Colombo',
    overdueAfterMinutes: 60,
    startsOn: '2026-12-19',
    endsOn: null,
    configuredByDoctorId: 'doc-001',
    updatedAt: '2026-12-19T09:00:00+05:30',
  },
  {
    id: 'bps-002',
    patientId: SECONDARY_PATIENT_ID,
    rule: { type: 'interval', intervalMinutes: 720, anchorAt: '2026-12-28T08:00:00+05:30' },
    timeZone: 'Asia/Colombo',
    overdueAfterMinutes: 45,
    startsOn: '2026-12-22',
    endsOn: null,
    configuredByDoctorId: 'doc-001',
    updatedAt: '2026-12-22T11:30:00+05:30',
  },
];

const BASE_NOTIFICATIONS: readonly Notification[] = [
  {
    id: 'notif-001',
    recipientUserId: 'usr-patient-001',
    patientId: PRIMARY_PATIENT_ID,
    category: 'device',
    severity: 'success',
    title: 'Electrode contact restored',
    message: 'Wearable PC-2026-001 confirmed steady electrode contact.',
    createdAt: '2026-12-28T08:22:00+05:30',
    readAt: '2026-12-28T08:30:00+05:30',
    incidentKey: 'dev-001:electrode_disconnected',
  },
  {
    id: 'notif-002',
    recipientUserId: 'usr-caregiver-001',
    patientId: PRIMARY_PATIENT_ID,
    category: 'blood_pressure',
    severity: 'info',
    title: 'Morning blood pressure recorded',
    message: 'Manual reading (125/77 mmHg) saved for Sunil Jayasinghe.',
    createdAt: '2026-12-28T08:04:00+05:30',
    readAt: '2026-12-28T08:05:00+05:30',
    incidentKey: null,
  },
  {
    id: 'notif-003',
    recipientUserId: 'usr-doctor-001',
    patientId: SECONDARY_PATIENT_ID,
    category: 'alert',
    severity: 'warning',
    title: 'Device-flagged ECG strip uploaded',
    message: 'A 60-second ECG segment from Nimal Perera is ready for clinician review.',
    createdAt: '2026-12-28T09:32:00+05:30',
    readAt: null,
    incidentKey: 'dev-002:device_flagged_event',
  },
];

const BASE_ALERTS: readonly Alert[] = [
  {
    id: 'alrt-101',
    patientId: SECONDARY_PATIENT_ID,
    deviceId: 'dev-002',
    type: 'device_flagged_event',
    severity: 'warning',
    status: 'active',
    description: 'Wearable flagged an ECG segment for clinician review.',
    raisedAt: '2026-12-28T09:31:00+05:30',
    acknowledgedAt: null,
    acknowledgedByUserId: null,
    resolvedAt: null,
    incidentKey: 'dev-002:device_flagged_event',
  },
];

export interface ScenarioDataset {
  scenarioId: MockScenarioId;
  referenceTime: IsoDateTimeString;
  patients: Patient[];
  doctors: Doctor[];
  caregivers: Caregiver[];
  devices: Device[];
  electrodeStatusByDevice: Record<string, ElectrodeStatus>;
  signalQualityByDevice: Record<string, SignalQuality>;
  deviceEvents: DeviceEvent[];
  heartRateReadings: HeartRateReading[];
  activityReadings: ActivityReading[];
  ecgRecordings: EcgRecording[];
  bloodPressureReadings: BloodPressureReading[];
  bloodPressureSchedules: BloodPressureSchedule[];
  primaryBpScheduleStatus: BloodPressureScheduleStatus;
  primaryNextBpScheduledAt: IsoDateTimeString | null;
  primaryDataAvailability: DataAvailability;
  primaryLowBattery: boolean;
  notifications: Notification[];
  alerts: Alert[];
  sosEvents: SosEvent[];
}

/**
 * Produces a fresh, deterministic snapshot for the chosen demonstration scenario.
 */
export function getScenarioDataset(scenarioId: MockScenarioId): ScenarioDataset {
  const devices = BASE_DEVICES.map((item) => ({ ...item }));
  const heartRateReadings = BASE_HEART_RATE_READINGS.map((item) => ({ ...item }));
  const activityReadings = BASE_ACTIVITY_READINGS.map((item) => ({ ...item }));
  const ecgRecordings = BASE_ECG_RECORDINGS.map((item) => ({ ...item }));
  const bloodPressureReadings = BASE_BP_READINGS.map((item) => ({ ...item }));
  const bloodPressureSchedules = BASE_BP_SCHEDULES.map((item) => ({ ...item }));
  const notifications = BASE_NOTIFICATIONS.map((item) => ({ ...item }));
  const alerts = BASE_ALERTS.map((item) => ({ ...item }));
  const deviceEvents: DeviceEvent[] = [];
  const sosEvents: SosEvent[] = [];

  const electrodeStatusByDevice: Record<string, ElectrodeStatus> = {
    'dev-001': {
      deviceId: 'dev-001',
      state: 'connected',
      leadOffPositive: false,
      leadOffNegative: false,
      reportedAt: '2026-12-28T10:28:00+05:30',
    },
    'dev-002': {
      deviceId: 'dev-002',
      state: 'connected',
      leadOffPositive: false,
      leadOffNegative: false,
      reportedAt: '2026-12-28T10:26:00+05:30',
    },
    'dev-003': {
      deviceId: 'dev-003',
      state: 'unknown',
      leadOffPositive: null,
      leadOffNegative: null,
      reportedAt: '2026-12-28T07:10:00+05:30',
    },
  };

  const signalQualityByDevice: Record<string, SignalQuality> = {
    'dev-001': {
      deviceId: 'dev-001',
      level: 'good',
      motionInterferenceDetected: false,
      assessedAt: '2026-12-28T10:28:00+05:30',
    },
    'dev-002': {
      deviceId: 'dev-002',
      level: 'acceptable',
      motionInterferenceDetected: false,
      assessedAt: '2026-12-28T10:26:00+05:30',
    },
    'dev-003': {
      deviceId: 'dev-003',
      level: 'unknown',
      motionInterferenceDetected: null,
      assessedAt: '2026-12-28T07:10:00+05:30',
    },
  };

  let primaryBpScheduleStatus: BloodPressureScheduleStatus = 'upcoming';
  let primaryNextBpScheduledAt: IsoDateTimeString | null = '2026-12-28T20:00:00+05:30';
  let primaryDataAvailability: DataAvailability = 'available';
  let primaryLowBattery = false;

  const primaryDevice = devices[0];
  if (!primaryDevice) {
    throw new Error('Primary mock device is missing.');
  }

  switch (scenarioId) {
    case 'electrode_disconnected': {
      electrodeStatusByDevice['dev-001'] = {
        deviceId: 'dev-001',
        state: 'disconnected',
        leadOffPositive: true,
        leadOffNegative: false,
        reportedAt: '2026-12-28T10:29:00+05:30',
      };
      signalQualityByDevice['dev-001'] = {
        deviceId: 'dev-001',
        level: 'unusable',
        motionInterferenceDetected: false,
        assessedAt: '2026-12-28T10:29:00+05:30',
      };
      heartRateReadings.push({
        id: 'hr-008',
        patientId: PRIMARY_PATIENT_ID,
        deviceId: 'dev-001',
        recordedAt: '2026-12-28T10:29:00+05:30',
        bpm: null,
        signalQuality: 'unusable',
      });
      primaryDataAvailability = 'unavailable';
      deviceEvents.push({
        id: 'evt-001',
        deviceId: 'dev-001',
        patientId: PRIMARY_PATIENT_ID,
        issue: 'electrode_disconnected',
        kind: 'issue_raised',
        source: 'wearable',
        occurredAt: '2026-12-28T10:29:00+05:30',
        receivedAt: '2026-12-28T10:29:02+05:30',
      });
      alerts.unshift({
        id: 'alrt-elec-001',
        patientId: PRIMARY_PATIENT_ID,
        deviceId: 'dev-001',
        type: 'electrode_disconnected',
        severity: 'critical',
        status: 'active',
        description: 'Electrode contact lost on wearable PC-2026-001.',
        raisedAt: '2026-12-28T10:29:00+05:30',
        acknowledgedAt: null,
        acknowledgedByUserId: null,
        resolvedAt: null,
        incidentKey: 'dev-001:electrode_disconnected',
      });
      notifications.unshift({
        id: 'notif-elec-001',
        recipientUserId: 'usr-patient-001',
        patientId: PRIMARY_PATIENT_ID,
        category: 'device',
        severity: 'critical',
        title: 'Electrode disconnected',
        message:
          'Wearable reported lost electrode contact. Please check that electrodes are firmly attached.',
        createdAt: '2026-12-28T10:29:02+05:30',
        readAt: null,
        incidentKey: 'dev-001:electrode_disconnected',
      });
      break;
    }

    case 'poor_signal_quality': {
      electrodeStatusByDevice['dev-001'] = {
        deviceId: 'dev-001',
        state: 'unreliable',
        leadOffPositive: false,
        leadOffNegative: false,
        reportedAt: '2026-12-28T10:28:00+05:30',
      };
      signalQualityByDevice['dev-001'] = {
        deviceId: 'dev-001',
        level: 'poor',
        motionInterferenceDetected: false,
        assessedAt: '2026-12-28T10:28:00+05:30',
      };
      deviceEvents.push({
        id: 'evt-002',
        deviceId: 'dev-001',
        patientId: PRIMARY_PATIENT_ID,
        issue: 'poor_signal_quality',
        kind: 'issue_raised',
        source: 'wearable',
        occurredAt: '2026-12-28T10:26:00+05:30',
        receivedAt: '2026-12-28T10:26:03+05:30',
      });
      notifications.unshift({
        id: 'notif-sig-001',
        recipientUserId: 'usr-patient-001',
        patientId: PRIMARY_PATIENT_ID,
        category: 'device',
        severity: 'warning',
        title: 'Poor ECG signal quality',
        message: 'The ECG signal is weak. Sit still for a moment and check jacket fit.',
        createdAt: '2026-12-28T10:26:03+05:30',
        readAt: null,
        incidentKey: 'dev-001:poor_signal_quality',
      });
      break;
    }

    case 'motion_interference': {
      signalQualityByDevice['dev-001'] = {
        deviceId: 'dev-001',
        level: 'poor',
        motionInterferenceDetected: true,
        assessedAt: '2026-12-28T10:28:00+05:30',
      };
      deviceEvents.push({
        id: 'evt-003',
        deviceId: 'dev-001',
        patientId: PRIMARY_PATIENT_ID,
        issue: 'motion_interference',
        kind: 'issue_raised',
        source: 'wearable',
        occurredAt: '2026-12-28T10:27:00+05:30',
        receivedAt: '2026-12-28T10:27:02+05:30',
      });
      notifications.unshift({
        id: 'notif-mot-001',
        recipientUserId: 'usr-patient-001',
        patientId: PRIMARY_PATIENT_ID,
        category: 'device',
        severity: 'warning',
        title: 'Motion-related signal interference',
        message: 'Movement is affecting the ECG trace. Pause briefly for a clearer reading.',
        createdAt: '2026-12-28T10:27:02+05:30',
        readAt: null,
        incidentKey: 'dev-001:motion_interference',
      });
      break;
    }

    case 'low_battery': {
      primaryDevice.batteryLevelPercent = 14;
      primaryLowBattery = true;
      deviceEvents.push({
        id: 'evt-004',
        deviceId: 'dev-001',
        patientId: PRIMARY_PATIENT_ID,
        issue: 'low_battery',
        kind: 'issue_raised',
        source: 'wearable',
        occurredAt: '2026-12-28T10:20:00+05:30',
        receivedAt: '2026-12-28T10:20:02+05:30',
      });
      notifications.unshift({
        id: 'notif-bat-001',
        recipientUserId: 'usr-patient-001',
        patientId: PRIMARY_PATIENT_ID,
        category: 'device',
        severity: 'warning',
        title: 'Wearable battery low (14%)',
        message: 'Please plan to recharge the wearable battery soon.',
        createdAt: '2026-12-28T10:20:02+05:30',
        readAt: null,
        incidentKey: 'dev-001:low_battery',
      });
      break;
    }

    case 'device_disconnected': {
      primaryDevice.connectionStatus = 'disconnected';
      primaryDevice.lastSeenAt = '2026-12-28T08:45:00+05:30';
      primaryDevice.lastSyncAt = '2026-12-28T08:40:00+05:30';
      electrodeStatusByDevice['dev-001'] = {
        deviceId: 'dev-001',
        state: 'unknown',
        leadOffPositive: null,
        leadOffNegative: null,
        reportedAt: '2026-12-28T08:45:00+05:30',
      };
      signalQualityByDevice['dev-001'] = {
        deviceId: 'dev-001',
        level: 'unknown',
        motionInterferenceDetected: null,
        assessedAt: '2026-12-28T08:45:00+05:30',
      };
      primaryDataAvailability = 'stale';
      deviceEvents.push({
        id: 'evt-005',
        deviceId: 'dev-001',
        patientId: PRIMARY_PATIENT_ID,
        issue: 'wearable_disconnected',
        kind: 'issue_raised',
        source: 'gateway',
        occurredAt: '2026-12-28T08:45:00+05:30',
        receivedAt: '2026-12-28T08:46:00+05:30',
      });
      alerts.unshift({
        id: 'alrt-disc-001',
        patientId: PRIMARY_PATIENT_ID,
        deviceId: 'dev-001',
        type: 'wearable_disconnected',
        severity: 'critical',
        status: 'active',
        description: 'Wearable PC-2026-001 disconnected from smartphone gateway.',
        raisedAt: '2026-12-28T08:45:00+05:30',
        acknowledgedAt: null,
        acknowledgedByUserId: null,
        resolvedAt: null,
        incidentKey: 'dev-001:wearable_disconnected',
      });
      break;
    }

    case 'missing_readings': {
      // Introduce explicit null gaps in heart rate and activity series, and null latest reading.
      for (const reading of heartRateReadings) {
        if (reading.id === 'hr-004' || reading.id === 'hr-005' || reading.id === 'hr-007') {
          reading.bpm = null;
          reading.signalQuality = 'unknown';
        }
      }
      for (const reading of activityReadings) {
        if (reading.id === 'act-003' || reading.id === 'act-005') {
          reading.steps = null;
          reading.activityLevel = 'unknown';
        }
      }
      primaryDataAvailability = 'unavailable';
      alerts.unshift({
        id: 'alrt-miss-001',
        patientId: PRIMARY_PATIENT_ID,
        deviceId: 'dev-001',
        type: 'missing_data',
        severity: 'warning',
        status: 'active',
        description: 'Several scheduled telemetry intervals are missing valid readings.',
        raisedAt: '2026-12-28T10:15:00+05:30',
        acknowledgedAt: null,
        acknowledgedByUserId: null,
        resolvedAt: null,
        incidentKey: 'dev-001:missing_data',
      });
      break;
    }

    case 'overdue_bp': {
      // Remove today's morning reading so the 08:00 scheduled measurement is 2h 30m overdue.
      const morningIndex = bloodPressureReadings.findIndex((item) => item.id === 'bp-005');
      if (morningIndex !== -1) bloodPressureReadings.splice(morningIndex, 1);
      primaryBpScheduleStatus = 'overdue';
      primaryNextBpScheduledAt = '2026-12-28T08:00:00+05:30';
      alerts.unshift({
        id: 'alrt-bp-001',
        patientId: PRIMARY_PATIENT_ID,
        deviceId: null,
        type: 'blood_pressure_overdue',
        severity: 'warning',
        status: 'active',
        description: 'Scheduled 08:00 AM manual blood pressure measurement is overdue.',
        raisedAt: '2026-12-28T09:00:00+05:30',
        acknowledgedAt: null,
        acknowledgedByUserId: null,
        resolvedAt: null,
        incidentKey: 'pat-001:blood_pressure_overdue',
      });
      notifications.unshift({
        id: 'notif-bp-overdue',
        recipientUserId: 'usr-caregiver-001',
        patientId: PRIMARY_PATIENT_ID,
        category: 'blood_pressure',
        severity: 'warning',
        title: 'Blood pressure measurement overdue',
        message:
          'The 08:00 AM blood pressure reading for Sunil Jayasinghe has not been recorded yet.',
        createdAt: '2026-12-28T09:00:00+05:30',
        readAt: null,
        incidentKey: 'pat-001:blood_pressure_overdue',
      });
      break;
    }

    case 'pending_sos': {
      sosEvents.push({
        id: 'sos-sim-001',
        patientId: PRIMARY_PATIENT_ID,
        deviceId: 'dev-001',
        triggerSource: 'wearable_button',
        triggeredAt: '2026-12-28T10:28:30+05:30',
        status: 'received_by_server',
        deliveryAttempts: [
          {
            recipientUserId: 'usr-caregiver-001',
            recipientRole: 'caregiver',
            channel: 'in_app',
            status: 'sent',
            updatedAt: '2026-12-28T10:28:35+05:30',
          },
          {
            recipientUserId: 'usr-doctor-001',
            recipientRole: 'doctor',
            channel: 'in_app',
            status: 'queued',
            updatedAt: '2026-12-28T10:28:35+05:30',
          },
        ],
        acknowledgedByUserId: null,
        acknowledgedAt: null,
        resolvedAt: null,
        // Always true in synthetic mock mode so UI never claims real emergency dispatch.
        isSimulated: true,
      });
      alerts.unshift({
        id: 'alrt-sos-001',
        patientId: PRIMARY_PATIENT_ID,
        deviceId: 'dev-001',
        type: 'sos',
        severity: 'critical',
        status: 'active',
        description: 'Simulated SOS event received from wearable button; awaiting acknowledgement.',
        raisedAt: '2026-12-28T10:28:30+05:30',
        acknowledgedAt: null,
        acknowledgedByUserId: null,
        resolvedAt: null,
        incidentKey: 'pat-001:sos:sos-sim-001',
      });
      notifications.unshift({
        id: 'notif-sos-001',
        recipientUserId: 'usr-caregiver-001',
        patientId: PRIMARY_PATIENT_ID,
        category: 'sos',
        severity: 'critical',
        title: 'Simulated SOS request received',
        message:
          'A simulated SOS request for Sunil Jayasinghe is awaiting acknowledgement (demo mode — no real medical personnel were contacted).',
        createdAt: '2026-12-28T10:28:35+05:30',
        readAt: null,
        incidentKey: 'pat-001:sos:sos-sim-001',
      });
      break;
    }

    case 'internet_unavailable':
    case 'connected_recording':
      break;
  }

  return {
    scenarioId,
    referenceTime: MOCK_REFERENCE_TIME,
    patients: MOCK_PATIENTS.map((item) => ({
      ...item,
      assignedDoctorIds: [...item.assignedDoctorIds],
      authorizedCaregiverIds: [...item.authorizedCaregiverIds],
    })),
    doctors: MOCK_DOCTORS.map((item) => ({
      ...item,
      assignedPatientIds: [...item.assignedPatientIds],
    })),
    caregivers: MOCK_CAREGIVERS.map((item) => ({
      ...item,
      authorizedPatientIds: [...item.authorizedPatientIds],
    })),
    devices,
    electrodeStatusByDevice,
    signalQualityByDevice,
    deviceEvents,
    heartRateReadings,
    activityReadings,
    ecgRecordings,
    bloodPressureReadings,
    bloodPressureSchedules,
    primaryBpScheduleStatus,
    primaryNextBpScheduledAt,
    primaryDataAvailability,
    primaryLowBattery,
    notifications,
    alerts,
    sosEvents,
  };
}
