import { describe, expect, it } from 'vitest';
import { clearDevSession, createDevSession, readDevSession, writeDevSession } from './devSession';

describe('devSession', () => {
  it('returns null when no session is stored', () => {
    expect(readDevSession(true)).toBeNull();
  });

  it('round-trips a valid development session when enabled', () => {
    const session = createDevSession('caregiver');
    writeDevSession(session, true);
    expect(readDevSession(true)).toEqual(session);

    clearDevSession();
    expect(readDevSession(true)).toBeNull();
  });

  it('rejects malformed or tampered storage values', () => {
    window.sessionStorage.setItem('pulse-care.dev-session', '{not json');
    expect(readDevSession(true)).toBeNull();

    window.sessionStorage.setItem(
      'pulse-care.dev-session',
      JSON.stringify({ ...createDevSession('patient'), role: 'superuser' }),
    );
    expect(readDevSession(true)).toBeNull();
  });

  it('ignores stored sessions and blocks writes when development role switching is disabled', () => {
    const session = createDevSession('doctor');
    writeDevSession(session, true);
    expect(readDevSession(true)).toEqual(session);

    // When disabled, previously stored development sessions must be ignored.
    expect(readDevSession(false)).toBeNull();

    clearDevSession();
    writeDevSession(session, false);
    expect(window.sessionStorage.getItem('pulse-care.dev-session')).toBeNull();
  });
});
