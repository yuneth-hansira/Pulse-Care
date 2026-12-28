import type { IanaTimeZone, IsoDateTimeString } from '@/types';

export const DEFAULT_TIME_ZONE: IanaTimeZone = 'Asia/Colombo';

/**
 * Safely parses an ISO 8601 timestamp string into a `Date`.
 * Returns `null` for nullish, empty, or invalid timestamps.
 */
export function parseIsoDateTime(value: IsoDateTimeString | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Formats a date and time in the requested IANA time zone (e.g. `28 Dec 2026, 10:30 AM`). */
export function formatDateTime(
  value: IsoDateTimeString | Date | null | undefined,
  timeZone: IanaTimeZone = DEFAULT_TIME_ZONE,
): string {
  const date = value instanceof Date ? value : parseIsoDateTime(value);
  if (!date) return 'Unavailable';

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
}

/** Formats a calendar date in the requested IANA time zone (e.g. `28 Dec 2026`). */
export function formatDate(
  value: IsoDateTimeString | Date | null | undefined,
  timeZone: IanaTimeZone = DEFAULT_TIME_ZONE,
): string {
  const date = value instanceof Date ? value : parseIsoDateTime(value);
  if (!date) return 'Unavailable';

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone,
  }).format(date);
}

/** Formats a local time of day in the requested IANA time zone (e.g. `10:30 AM`). */
export function formatTime(
  value: IsoDateTimeString | Date | null | undefined,
  timeZone: IanaTimeZone = DEFAULT_TIME_ZONE,
): string {
  const date = value instanceof Date ? value : parseIsoDateTime(value);
  if (!date) return 'Unavailable';

  return new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
}

/** Formats a compact axis/table timestamp (e.g. `28 Dec, 10:30`). */
export function formatShortDateTime(
  value: IsoDateTimeString | Date | null | undefined,
  timeZone: IanaTimeZone = DEFAULT_TIME_ZONE,
): string {
  const date = value instanceof Date ? value : parseIsoDateTime(value);
  if (!date) return 'Unavailable';

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(date);
}

/**
 * Formats a duration in minutes into a concise, plain-English phrase.
 * Examples: `0` -> `Less than 1 min`, `45` -> `45 min`, `90` -> `1 hr 30 min`, `1500` -> `1 day 1 hr`.
 */
export function formatDurationMinutes(totalMinutes: number | null | undefined): string {
  if (totalMinutes === null || totalMinutes === undefined || !Number.isFinite(totalMinutes)) {
    return 'Unavailable';
  }

  const rounded = Math.round(Math.abs(totalMinutes));
  if (rounded < 1) return 'Less than 1 min';
  if (rounded < 60) return `${rounded} min`;

  const days = Math.floor(rounded / 1440);
  const hours = Math.floor((rounded % 1440) / 60);
  const minutes = rounded % 60;

  if (days > 0) {
    const dayLabel = days === 1 ? '1 day' : `${days} days`;
    return hours > 0 ? `${dayLabel} ${hours} hr` : dayLabel;
  }

  return minutes > 0 ? `${hours} hr ${minutes} min` : `${hours} hr`;
}

/**
 * Formats an ISO timestamp relative to `now` (controllable for deterministic tests).
 * Examples: `Just now`, `5 min ago`, `2 hr ago`, `In 35 min`, `Yesterday`.
 */
export function formatRelativeTime(
  value: IsoDateTimeString | Date | null | undefined,
  now: Date = new Date(),
): string {
  const date = value instanceof Date ? value : parseIsoDateTime(value);
  if (!date) return 'Unavailable';

  const diffSeconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 45) return 'Just now';

  const isFuture = diffSeconds > 0;
  const minutes = Math.round(absSeconds / 60);

  if (minutes < 60) {
    return isFuture ? `In ${minutes} min` : `${minutes} min ago`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return isFuture ? `In ${hours} hr` : `${hours} hr ago`;
  }

  const days = Math.round(hours / 24);
  if (days === 1) return isFuture ? 'Tomorrow' : 'Yesterday';
  return isFuture ? `In ${days} days` : `${days} days ago`;
}

/** Returns `true` when `value` is older than `maxAgeMinutes` relative to `now`. */
export function isTimestampStale(
  value: IsoDateTimeString | Date | null | undefined,
  maxAgeMinutes: number,
  now: Date = new Date(),
): boolean {
  const date = value instanceof Date ? value : parseIsoDateTime(value);
  if (!date) return false;
  return now.getTime() - date.getTime() > maxAgeMinutes * 60_000;
}
