import type { EntityId, IsoDateTimeString } from './common';
import type { SignalQualityLevel } from './device';

/**
 * Heart rate calculated by the wearable.
 * `bpm` is `null` when no reliable value could be calculated — this must be
 * displayed as "unavailable", never as a normal reading.
 */
export interface HeartRateReading {
  id: EntityId;
  patientId: EntityId;
  deviceId: EntityId;
  recordedAt: IsoDateTimeString;
  bpm: number | null;
  signalQuality: SignalQualityLevel;
}

export type EcgRecordingTrigger =
  'scheduled' | 'patient_initiated' | 'device_flagged_event' | 'sos';

export type RecordingSyncStatus = 'stored_on_device' | 'uploading' | 'synced' | 'sync_failed';

/** A single-lead ECG recording segment captured by the AD8232. */
export interface EcgRecording {
  id: EntityId;
  patientId: EntityId;
  deviceId: EntityId;
  startedAt: IsoDateTimeString;
  endedAt: IsoDateTimeString;
  sampleRateHz: number;
  leadConfiguration: 'single_lead';
  trigger: EcgRecordingTrigger;
  signalQuality: SignalQualityLevel;
  motionInterferenceDetected: boolean | null;
  syncStatus: RecordingSyncStatus;
  /** URL of the waveform data once uploaded; `null` while only stored on the device. */
  waveformUrl: string | null;
}

export type ActivityLevel = 'rest' | 'light' | 'moderate' | 'vigorous' | 'unknown';

/**
 * Movement / activity summary derived from the MPU6050 sensor over a time interval.
 * `steps` is `null` when unavailable — never represented as zero.
 */
export interface ActivityReading {
  id: EntityId;
  patientId: EntityId;
  deviceId: EntityId;
  recordedAt: IsoDateTimeString;
  steps: number | null;
  activityLevel: ActivityLevel;
}
