import type { User, UserRole } from '@/types';

/**
 * SYNTHETIC demo accounts used by the development role selector.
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
    lastLoginAt: null,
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
    lastLoginAt: null,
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
    lastLoginAt: null,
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
    lastLoginAt: null,
  },
};
