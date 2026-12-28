import { useQuery } from '@tanstack/react-query';
import { getBloodPressureSummary } from '@/services/api/bloodPressureService';
import {
  getActivityReadings,
  getEcgRecordings,
  getHeartRateReadings,
  getPatientDeviceOverview,
} from '@/services/api/monitoringService';
import {
  getAlerts,
  getDevices,
  getNotifications,
  getSosEvents,
} from '@/services/api/notificationsService';
import { getAdminPatientDirectory, getPatients } from '@/services/api/patientsService';
import type { EntityId, Session } from '@/types';
import { queryKeys } from './queryKeys';
import { useMockConfig } from './useMockConfig';

export function usePatientsQuery(session: Session | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey: session
      ? queryKeys.patients(session.role, session.userId, scenarioId)
      : ['patients', 'anonymous'],
    queryFn: () => {
      if (!session) throw new Error('Session required');
      return getPatients(session);
    },
    enabled: session !== null,
  });
}

export function useAdminPatientDirectoryQuery(session: Session | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey: session
      ? queryKeys.adminPatientDirectory(session.userId, scenarioId)
      : ['admin-patients', 'anonymous'],
    queryFn: () => {
      if (!session) throw new Error('Session required');
      return getAdminPatientDirectory(session);
    },
    enabled: session?.role === 'admin',
  });
}

export function useHeartRateQuery(session: Session | null, patientId: EntityId | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey:
      session && patientId
        ? queryKeys.heartRate(patientId, session.role, scenarioId)
        : ['heart-rate', 'disabled'],
    queryFn: () => {
      if (!session || !patientId) throw new Error('Session and patientId required');
      return getHeartRateReadings(session, patientId);
    },
    enabled: session !== null && patientId !== null,
  });
}

export function useActivityQuery(session: Session | null, patientId: EntityId | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey:
      session && patientId
        ? queryKeys.activity(patientId, session.role, scenarioId)
        : ['activity', 'disabled'],
    queryFn: () => {
      if (!session || !patientId) throw new Error('Session and patientId required');
      return getActivityReadings(session, patientId);
    },
    enabled: session !== null && patientId !== null,
  });
}

export function useEcgRecordingsQuery(session: Session | null, patientId: EntityId | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey:
      session && patientId
        ? queryKeys.ecgRecordings(patientId, session.role, scenarioId)
        : ['ecg-recordings', 'disabled'],
    queryFn: () => {
      if (!session || !patientId) throw new Error('Session and patientId required');
      return getEcgRecordings(session, patientId);
    },
    enabled: session !== null && patientId !== null,
  });
}

export function usePatientDeviceOverviewQuery(session: Session | null, patientId: EntityId | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey:
      session && patientId
        ? queryKeys.deviceOverview(patientId, session.role, scenarioId)
        : ['device-overview', 'disabled'],
    queryFn: () => {
      if (!session || !patientId) throw new Error('Session and patientId required');
      return getPatientDeviceOverview(session, patientId);
    },
    enabled: session !== null && patientId !== null,
  });
}

export function useBloodPressureQuery(session: Session | null, patientId: EntityId | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey:
      session && patientId
        ? queryKeys.bloodPressure(patientId, session.role, scenarioId)
        : ['blood-pressure', 'disabled'],
    queryFn: () => {
      if (!session || !patientId) throw new Error('Session and patientId required');
      return getBloodPressureSummary(session, patientId);
    },
    enabled: session !== null && patientId !== null,
  });
}

export function useNotificationsQuery(session: Session | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey: session
      ? queryKeys.notifications(session.userId, scenarioId)
      : ['notifications', 'anonymous'],
    queryFn: () => {
      if (!session) throw new Error('Session required');
      return getNotifications(session);
    },
    enabled: session !== null,
  });
}

export function useAlertsQuery(session: Session | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey: session
      ? queryKeys.alerts(session.role, session.userId, scenarioId)
      : ['alerts', 'anonymous'],
    queryFn: () => {
      if (!session) throw new Error('Session required');
      return getAlerts(session);
    },
    enabled: session !== null,
  });
}

export function useSosEventsQuery(session: Session | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey: session
      ? queryKeys.sosEvents(session.role, session.userId, scenarioId)
      : ['sos-events', 'anonymous'],
    queryFn: () => {
      if (!session) throw new Error('Session required');
      return getSosEvents(session);
    },
    enabled: session !== null,
  });
}

export function useDevicesQuery(session: Session | null) {
  const { scenarioId } = useMockConfig();
  return useQuery({
    queryKey: session
      ? queryKeys.devices(session.role, session.userId, scenarioId)
      : ['devices', 'anonymous'],
    queryFn: () => {
      if (!session) throw new Error('Session required');
      return getDevices(session);
    },
    enabled: session !== null,
  });
}
