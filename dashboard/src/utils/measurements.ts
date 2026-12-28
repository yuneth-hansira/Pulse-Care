/**
 * Safe measurement formatting utilities.
 *
 * Missing or invalid values are NEVER converted to zero or healthy defaults.
 */

export interface FormattedMeasurement {
  available: boolean;
  value: string;
  unit: string;
  text: string;
}

function isValidNumber(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function formatHeartRate(bpm: number | null | undefined): FormattedMeasurement {
  if (!isValidNumber(bpm)) {
    return { available: false, value: '—', unit: 'bpm', text: 'Unavailable' };
  }
  const rounded = Math.round(bpm);
  return { available: true, value: `${rounded}`, unit: 'bpm', text: `${rounded} bpm` };
}

export function formatBloodPressure(
  systolicMmHg: number | null | undefined,
  diastolicMmHg: number | null | undefined,
): FormattedMeasurement {
  if (!isValidNumber(systolicMmHg) || !isValidNumber(diastolicMmHg)) {
    return { available: false, value: '—', unit: 'mmHg', text: 'Unavailable' };
  }
  const value = `${Math.round(systolicMmHg)}/${Math.round(diastolicMmHg)}`;
  return { available: true, value, unit: 'mmHg', text: `${value} mmHg` };
}

export function formatBatteryPercent(percent: number | null | undefined): FormattedMeasurement {
  if (!isValidNumber(percent)) {
    return { available: false, value: '—', unit: '%', text: 'Unavailable' };
  }
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return { available: true, value: `${clamped}`, unit: '%', text: `${clamped}%` };
}

export function formatSteps(steps: number | null | undefined): FormattedMeasurement {
  if (!isValidNumber(steps)) {
    return { available: false, value: '—', unit: 'steps', text: 'Unavailable' };
  }
  const formatted = new Intl.NumberFormat('en-US').format(Math.max(0, Math.round(steps)));
  return { available: true, value: formatted, unit: 'steps', text: `${formatted} steps` };
}
