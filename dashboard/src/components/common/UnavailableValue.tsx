import { Minus } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface UnavailableValueProps {
  label?: string;
  reason?: string;
  /** Compact inline style for table cells and badges. */
  compact?: boolean;
  className?: string;
}

/**
 * Neutral placeholder for missing or unavailable physiological/device readings.
 * Never displays zero or green "healthy" styling.
 */
export function UnavailableValue({
  label = 'Unavailable',
  reason,
  compact = false,
  className,
}: UnavailableValueProps) {
  if (compact) {
    return (
      <span className={cn('inline-flex items-center gap-1 text-sm text-fg-muted', className)}>
        <Minus aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div className={cn('space-y-0.5', className)}>
      <p className="text-2xl font-semibold tracking-tight text-fg-muted">—</p>
      <p className="text-sm font-medium text-fg-muted">{label}</p>
      {reason ? <p className="text-xs text-fg-muted">{reason}</p> : null}
    </div>
  );
}
