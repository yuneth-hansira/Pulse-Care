import { FlaskConical } from 'lucide-react';

/**
 * Persistent notice shown in development sessions so nobody mistakes
 * synthetic data for real clinical information.
 */
export function DevelopmentBanner() {
  return (
    <div
      role="note"
      className="flex items-center justify-center gap-2 border-b border-warning/25 bg-warning-soft px-4 py-1.5 text-center text-xs font-medium text-fg sm:text-sm"
    >
      <FlaskConical aria-hidden="true" className="size-4 shrink-0 text-warning" />
      <span>Development build · Synthetic data only · Not for clinical use</span>
    </div>
  );
}
