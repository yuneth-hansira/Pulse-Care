import { useEffect, useState } from 'react';

interface UseNowOptions {
  /** Update interval in milliseconds. Defaults to 60 seconds. */
  intervalMs?: number;
  /** Disable the timer when live ticking is unnecessary. */
  enabled?: boolean;
  /** Optional fixed clock for deterministic tests and previews. */
  fixedNow?: Date;
}

/**
 * Returns the current time, updating at a controlled interval.
 * Does not schedule any timer when `enabled` is false or `fixedNow` is provided.
 */
export function useNow({
  intervalMs = 60_000,
  enabled = true,
  fixedNow,
}: UseNowOptions = {}): Date {
  const [now, setNow] = useState<Date>(() => fixedNow ?? new Date());

  useEffect(() => {
    if (fixedNow || !enabled || intervalMs <= 0) return;

    const timer = window.setInterval(() => {
      setNow(new Date());
    }, intervalMs);

    return () => {
      window.clearInterval(timer);
    };
  }, [enabled, fixedNow, intervalMs]);

  return fixedNow ?? now;
}
