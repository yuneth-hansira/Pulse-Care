import { AlertTriangle, OctagonAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface AlertBannerProps {
  severity: 'warning' | 'critical';
  title: string;
  description: string;
  timestampLabel?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * High-prominence, persistent alert banner for urgent patient/device conditions
 * (e.g. electrode disconnected, wearable disconnected, simulated SOS).
 * Intentionally does NOT include a casual dismiss button so unresolved warnings stay visible.
 */
export function AlertBanner({
  severity,
  title,
  description,
  timestampLabel,
  action,
  className,
}: AlertBannerProps) {
  const isCritical = severity === 'critical';
  const Icon = isCritical ? OctagonAlert : AlertTriangle;

  return (
    <div
      role="alert"
      aria-live={isCritical ? 'assertive' : 'polite'}
      className={cn(
        'flex flex-col gap-4 rounded-card border-l-4 p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5',
        isCritical
          ? 'border border-critical/30 border-l-critical bg-critical-soft'
          : 'border border-warning/30 border-l-warning bg-warning-soft',
        className,
      )}
    >
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full',
            isCritical ? 'bg-critical text-white' : 'bg-warning text-white',
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 space-y-1">
          <p className="text-base font-semibold text-fg">{title}</p>
          <p className="text-sm text-fg">{description}</p>
          {timestampLabel ? <p className="text-xs text-fg-muted">{timestampLabel}</p> : null}
        </div>
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
