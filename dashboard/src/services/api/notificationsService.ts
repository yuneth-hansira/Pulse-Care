import { env } from '@/config/env';
import { apiRequest } from '@/services/api/httpClient';
import { executeMockRequest } from '@/services/api/mockRuntime';
import { getAuthorizedClinicalPatientIds } from '@/services/api/permissions';
import type { Alert, Device, Notification, Session, SosEvent } from '@/types';

export async function getNotifications(session: Session): Promise<Notification[]> {
  if (!env.useMockApi) {
    return apiRequest<Notification[]>('/notifications');
  }

  return executeMockRequest((dataset) =>
    dataset.notifications.filter((item) => item.recipientUserId === session.userId),
  );
}

export async function getAlerts(session: Session): Promise<Alert[]> {
  if (!env.useMockApi) {
    return apiRequest<Alert[]>('/alerts');
  }

  return executeMockRequest((dataset) => {
    if (session.role === 'admin') {
      // Administrators only see technical device connectivity alerts, never clinical/SOS details.
      return dataset.alerts.filter((alert) => alert.type === 'wearable_disconnected');
    }
    const allowedPatients = new Set(getAuthorizedClinicalPatientIds(session, dataset));
    return dataset.alerts.filter((alert) => allowedPatients.has(alert.patientId));
  });
}

export async function getSosEvents(session: Session): Promise<SosEvent[]> {
  if (!env.useMockApi) {
    return apiRequest<SosEvent[]>('/sos-events');
  }

  return executeMockRequest((dataset) => {
    if (session.role === 'admin') return [];
    const allowedPatients = new Set(getAuthorizedClinicalPatientIds(session, dataset));
    return dataset.sosEvents.filter((event) => allowedPatients.has(event.patientId));
  });
}

export async function getDevices(session: Session): Promise<Device[]> {
  if (!env.useMockApi) {
    return apiRequest<Device[]>('/devices');
  }

  return executeMockRequest((dataset) => {
    if (session.role === 'admin') return dataset.devices;
    const allowedPatients = new Set(getAuthorizedClinicalPatientIds(session, dataset));
    return dataset.devices.filter(
      (device) =>
        device.assignedPatientId !== null && allowedPatients.has(device.assignedPatientId),
    );
  });
}
