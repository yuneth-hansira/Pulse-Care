import type { EntityId, IsoDateTimeString } from './common';

export type DeviceConnectionStatus = 'connected' | 'disconnected' | 'unknown';

export type DeviceRegistrationStatus = 'registered' | 'assigned' | 'retired';

/** A wearable monitoring jacket (ESP32 + AD8232 + MPU6050). */
export interface Device {
  id: EntityId;
  serialNumber: string;
  firmwareVersion: string | null;
  registrationStatus: DeviceRegistrationStatus;
  assignedPatientId: EntityId | null;
  connectionStatus: DeviceConnectionStatus;
  /** `null` when the battery level has not been reported. */
  batteryLevelPercent: number | null;
  lastSeenAt: IsoDateTimeString | null;
  /** Last successful upload of locally stored (microSD) data. */
  lastSyncAt: IsoDateTimeString | null;
}

/**
 * Electrode contact state derived from the AD8232 lead-off detection outputs.
 *
 * IMPORTANT: lead-off detection reports loss of electrode contact only.
 * It does NOT tell us whether electrodes are placed at the correct anatomical
 * position, so the UI must never claim to detect incorrect placement.
 */
export type ElectrodeContactState = 'connected' | 'disconnected' | 'unreliable' | 'unknown';

export interface ElectrodeStatus {
  deviceId: EntityId;
  state: ElectrodeContactState;
  /** Raw LO+ / LO- lead-off flags when reported by the device; `null` if not reported. */
  leadOffPositive: boolean | null;
  leadOffNegative: boolean | null;
  reportedAt: IsoDateTimeString;
}

/**
 * Signal quality category as reported by the device/backend algorithm.
 * The frontend does not compute or define thresholds for these categories.
 */
export type SignalQualityLevel = 'good' | 'acceptable' | 'poor' | 'unusable' | 'unknown';

export interface SignalQuality {
  deviceId: EntityId;
  level: SignalQualityLevel;
  /** Whether motion-related interference was detected (MPU6050-assisted); `null` if unknown. */
  motionInterferenceDetected: boolean | null;
  assessedAt: IsoDateTimeString;
}

/**
 * Device conditions that produce patient-facing warnings.
 * Each one can be "raised" and later "resolved" (e.g. electrode contact restored).
 */
export type DeviceIssueType =
  | 'electrode_disconnected'
  | 'poor_signal_quality'
  | 'motion_interference'
  | 'wearable_disconnected'
  | 'low_battery';

/** Where a device event was detected. Wearable disconnection is detected upstream, not by the device. */
export type DeviceEventSource = 'wearable' | 'gateway' | 'backend';

interface DeviceEventBase {
  id: EntityId;
  deviceId: EntityId;
  patientId: EntityId;
  issue: DeviceIssueType;
  source: DeviceEventSource;
  occurredAt: IsoDateTimeString;
  receivedAt: IsoDateTimeString;
}

/**
 * A real-time device event. Phase 1 defines the shape only; a mock event source
 * (later replaced by a WebSocket/SSE backend stream) will emit these.
 *
 * Warnings are de-duplicated per `(deviceId, issue)` while unresolved.
 */
export type DeviceEvent =
  (DeviceEventBase & { kind: 'issue_raised' }) | (DeviceEventBase & { kind: 'issue_resolved' });
