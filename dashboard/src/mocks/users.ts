import type { User, UserRole } from '@/types';

/**
 * Primary SYNTHETIC demo accounts used by the development role selector.
 * These are fictional people — no real patient data, passwords or tokens.
 */
export const MOCK_USERS: Record<UserRole, User> = {
  patient: {
    id: 'usr-patient-001',
    role: 'patient',
    fullName: 'Sunil Jayasinghe',
    email: 'patient.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-11-02T09:00:00+05:30',
    lastLoginAt: '2026-12-28T08:15:00+05:30',
  },
  doctor: {
    id: 'usr-doctor-001',
    role: 'doctor',
    fullName: 'Dr. Anjali Fernando',
    email: 'doctor.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-10-15T09:00:00+05:30',
    lastLoginAt: '2026-12-28T08:45:00+05:30',
  },
  caregiver: {
    id: 'usr-caregiver-001',
    role: 'caregiver',
    fullName: 'Kamala Jayasinghe',
    email: 'caregiver.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-11-02T09:30:00+05:30',
    lastLoginAt: '2026-12-28T09:10:00+05:30',
  },
  admin: {
    id: 'usr-admin-001',
    role: 'admin',
    fullName: 'System Administrator',
    email: 'admin.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-10-01T09:00:00+05:30',
    lastLoginAt: '2026-12-28T08:00:00+05:30',
  },
};

/** Extended synthetic directory for multi-patient assignment and access-control tests. */
export const MOCK_ALL_USERS: User[] = [
  MOCK_USERS.patient,
  {
    id: 'usr-patient-002',
    role: 'patient',
    fullName: 'Nimal Perera',
    email: 'nimal.perera.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-11-12T10:15:00+05:30',
    lastLoginAt: '2026-12-27T19:40:00+05:30',
  },
  {
    id: 'usr-patient-003',
    role: 'patient',
    fullName: 'Malini Bandara',
    email: 'malini.bandara.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-11-20T14:00:00+05:30',
    lastLoginAt: '2026-12-28T07:50:00+05:30',
  },
  MOCK_USERS.doctor,
  {
    id: 'usr-doctor-002',
    role: 'doctor',
    fullName: 'Dr. Ruwan Wickramasinghe',
    email: 'ruwan.doctor.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-10-18T11:00:00+05:30',
    lastLoginAt: '2026-12-28T07:30:00+05:30',
  },
  MOCK_USERS.caregiver,
  {
    id: 'usr-caregiver-002',
    role: 'caregiver',
    fullName: 'Dilshan Perera',
    email: 'dilshan.caregiver.demo@example.com',
    phoneNumber: null,
    accountStatus: 'active',
    timeZone: 'Asia/Colombo',
    createdAt: '2026-11-12T10:45:00+05:30',
    lastLoginAt: '2026-12-27T20:10:00+05:30',
  },
  MOCK_USERS.admin,
];
