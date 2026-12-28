/**
 * Shared primitive types used across the domain models.
 */

/** Opaque identifier issued by the backend (UUID or similar). */
export type EntityId = string;

/**
 * ISO 8601 timestamp that MUST include a UTC offset or `Z`,
 * e.g. `2026-12-28T10:53:41+05:30` or `2026-12-28T05:23:41Z`.
 * The UI converts it to the viewer's (or patient's) local time for display.
 */
export type IsoDateTimeString = string;

/** Calendar date without time, `YYYY-MM-DD`. */
export type IsoDateString = string;

/** IANA time-zone name, e.g. `Asia/Colombo`. */
export type IanaTimeZone = string;

/**
 * How trustworthy/fresh a piece of displayed data is.
 * - `available`: recent data received.
 * - `stale`: data exists but is older than the expected update window.
 * - `unavailable`: no data — must NEVER be rendered as a normal/healthy value.
 */
export type DataAvailability = 'available' | 'stale' | 'unavailable';
