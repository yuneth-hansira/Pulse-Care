import type { EntityId, IsoDateTimeString } from './common';
import type { DeviceIssueType } from './device';
import type { UserRole } from './user';

export type NotificationSeverity = 'info' | 'success' | 'warning' | 'critical';

export type NotificationCategory = 'device' | 'blood_pressure' | 'sos' | 'alert' | 'system';

/** A message shown to one user (and kept in their notification history). */
export interface Notification {
  id: EntityId;
  recipientUserId: EntityId;
  patientId: EntityId | null;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  message: string;
  createdAt: IsoDateTimeString;
  readAt: IsoDateTimeString | null;
  /**
   * Groups notifications that belong to the same unresolved incident
   * (e.g. `device-123:electrode_disconnected`) to prevent duplicates.
   */
  incidentKey: string | null;
}

export type AlertType =
  | DeviceIssueType
  | 'sos'
  | 'blood_pressure_overdue'
  | 'missing_data'
  /** Event flagged by the wearable's onboard logic for clinician review — not a diagnosis. */
  | 'device_flagged_event';

export type AlertStatus = 'active' | 'acknowledged' | 'resolved';

/** An actionable incident for doctors/caregivers that can be acknowledged. */
export interface Alert {
  id: EntityId;
  patientId: EntityId;
  deviceId: EntityId | null;
  type: AlertType;
  severity: NotificationSeverity;
  status: AlertStatus;
  description: string;
  raisedAt: IsoDateTimeString;
  acknowledgedAt: IsoDateTimeString | null;
  acknowledgedByUserId: EntityId | null;
  resolvedAt: IsoDateTimeString | null;
  incidentKey: string;
}

export type SosTriggerSource = 'wearable_button' | 'web_app';

/**
 * Overall progress of an SOS request. Each state only claims what has actually
 * been confirmed — e.g. `received_by_server` does NOT mean anyone has seen it.
 */
export type SosDeliveryStatus =
  | 'queued_on_device'
  | 'sent_from_gateway'
  | 'received_by_server'
  | 'recipients_notified'
  | 'acknowledged'
  | 'failed';

export interface SosDeliveryAttempt {
  recipientUserId: EntityId;
  recipientRole: UserRole;
  channel: 'in_app' | 'push' | 'sms';
  status: 'queued' | 'sent' | 'delivered' | 'failed';
  updatedAt: IsoDateTimeString;
}

export interface SosEvent {
  id: EntityId;
  patientId: EntityId;
  deviceId: EntityId | null;
  triggerSource: SosTriggerSource;
  triggeredAt: IsoDateTimeString;
  status: SosDeliveryStatus;
  deliveryAttempts: SosDeliveryAttempt[];
  acknowledgedByUserId: EntityId | null;
  acknowledgedAt: IsoDateTimeString | null;
  resolvedAt: IsoDateTimeString | null;
  /**
   * `true` for SOS events created by mock services. The UI must clearly label
   * these as simulated and never state that medical personnel were contacted.
   */
  isSimulated: boolean;
}
