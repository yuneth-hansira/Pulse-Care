import { describe, expect, it } from 'vitest';
import { clearDevSession, createDevSession, readDevSession, writeDevSession } from './devSession';

describe('devSession', () => {
  it('returns null when no session is stored', () => {
    expect(readDevSession()).toBeNull();
  });

  it('round-trips a valid development session', () => {
    const session = createDevSession('caregiver');
    writeDevSession(session);
    expect(readDevSession()).toEqual(session);

    clearDevSession();
    expect(readDevSession()).toBeNull();
  });

  it('rejects malformed or tampered storage values', () => {
    window.sessionStorage.setItem('pulse-care.dev-session', '{not json');
    expect(readDevSession()).toBeNull();

    window.sessionStorage.setItem(
      'pulse-care.dev-session',
      JSON.stringify({ ...createDevSession('patient'), role: 'superuser' }),
    );
    expect(readDevSession()).toBeNull();
  });
});
