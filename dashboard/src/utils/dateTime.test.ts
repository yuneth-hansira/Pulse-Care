import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatDurationMinutes,
  formatRelativeTime,
  formatTime,
  isTimestampStale,
} from './dateTime';

describe('dateTime utilities', () => {
  const fixedNow = new Date('2026-12-28T10:30:00+05:30');

  it('formats ISO timestamps in Asia/Colombo local time (converting from UTC)', () => {
    // 05:00 UTC === 10:30 AM in Asia/Colombo (UTC+05:30)
    expect(formatTime('2026-12-28T05:00:00Z', 'Asia/Colombo')).toMatch(/10:30\s*am/i);
    expect(formatDate('2026-12-28T05:00:00Z', 'Asia/Colombo')).toBe('28 Dec 2026');
    expect(formatDateTime('2026-12-28T05:00:00Z', 'Asia/Colombo')).toMatch(
      /28 Dec 2026.*10:30\s*am/i,
    );
  });

  it('returns Unavailable for null or invalid timestamps', () => {
    expect(formatDateTime(null)).toBe('Unavailable');
    expect(formatTime('not-a-date')).toBe('Unavailable');
    expect(formatRelativeTime(undefined, fixedNow)).toBe('Unavailable');
  });

  it('formats relative past and future times deterministically', () => {
    expect(formatRelativeTime('2026-12-28T10:29:40+05:30', fixedNow)).toBe('Just now');
    expect(formatRelativeTime('2026-12-28T10:25:00+05:30', fixedNow)).toBe('5 min ago');
    expect(formatRelativeTime('2026-12-28T08:30:00+05:30', fixedNow)).toBe('2 hr ago');
    expect(formatRelativeTime('2026-12-28T11:15:00+05:30', fixedNow)).toBe('In 45 min');
    expect(formatRelativeTime('2026-12-27T10:30:00+05:30', fixedNow)).toBe('Yesterday');
  });

  it('formats durations cleanly', () => {
    expect(formatDurationMinutes(0)).toBe('Less than 1 min');
    expect(formatDurationMinutes(42)).toBe('42 min');
    expect(formatDurationMinutes(90)).toBe('1 hr 30 min');
    expect(formatDurationMinutes(1500)).toBe('1 day 1 hr');
    expect(formatDurationMinutes(null)).toBe('Unavailable');
  });

  it('detects stale timestamps relative to a controllable clock', () => {
    expect(isTimestampStale('2026-12-28T10:25:00+05:30', 15, fixedNow)).toBe(false);
    expect(isTimestampStale('2026-12-28T10:00:00+05:30', 15, fixedNow)).toBe(true);
    expect(isTimestampStale(null, 15, fixedNow)).toBe(false);
  });
});
