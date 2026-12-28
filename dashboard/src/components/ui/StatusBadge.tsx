import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'critical';

export interface StatusBadgeProps {
  tone?: StatusTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'border-border bg-background text-fg-muted',
  info: 'border-primary/20 bg-info-soft text-primary',
  success: 'border-success/20 bg-success-soft text-success',
  warning: 'border-warning/25 bg-warning-soft text-warning',
  critical: 'border-critical/25 bg-critical-soft text-critical',
};

/**
 * Compact status indicator. Always pair with clear text (and an icon for critical/warning
 * states) so meaning is never conveyed by colour alone.
 */
export function StatusBadge({ tone = 'neutral', icon, children, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {icon ? <span className="shrink-0">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
