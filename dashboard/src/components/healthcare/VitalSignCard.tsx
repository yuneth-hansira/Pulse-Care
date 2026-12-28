import type { ReactNode } from 'react';
import { StaleDataNotice } from '@/components/common/StaleDataNotice';
import { UnavailableValue } from '@/components/common/UnavailableValue';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import type { DataAvailability, IanaTimeZone, IsoDateTimeString } from '@/types';
import { DEFAULT_TIME_ZONE, formatDateTime, formatRelativeTime } from '@/utils/dateTime';
import { cn } from '@/utils/cn';

export interface VitalSignCardProps {
  title: string;
  /** Formatted measurement value (e.g. `"72"` or `"124/78"`), or `null` when unavailable. */
  value: string | null;
  unit?: string;
  availability: DataAvailability;
  recordedAt?: IsoDateTimeString | null;
  now?: Date;
  timeZone?: IanaTimeZone;
  subtitle?: string;
  unavailableReason?: string;
  icon?: ReactNode;
  statusBadge?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  className?: string;
}

/**
 * Presentation card for physiological readings such as heart rate or blood pressure.
 * Designed for high legibility (including elderly patients) and safe handling of
 * unavailable or stale readings.
 */
export function VitalSignCard({
  title,
  value,
  unit,
  availability,
  recordedAt = null,
  now,
  timeZone = DEFAULT_TIME_ZONE,
  subtitle,
  unavailableReason,
  icon,
  statusBadge,
  footer,
  loading = false,
  className,
}: VitalSignCardProps) {
  const isUnavailable = availability === 'unavailable' || value === null;

  return (
    <Card className={cn('flex flex-col justify-between gap-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {icon ? (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
              {icon}
            </span>
          ) : null}
          <div>
            <h3 className="text-sm font-semibold text-fg sm:text-base">{title}</h3>
            {subtitle ? <p className="text-xs text-fg-muted">{subtitle}</p> : null}
          </div>
        </div>
        {statusBadge ? <div className="shrink-0">{statusBadge}</div> : null}
      </div>

      {loading ? (
        <div role="status" aria-label={`Loading ${title}`} className="space-y-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-4 w-44" />
        </div>
      ) : isUnavailable ? (
        <UnavailableValue
          label="Reading unavailable"
          reason={unavailableReason ?? 'No valid measurement has been received.'}
        />
      ) : (
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-semibold tracking-tight text-fg tabular-nums">
              {value}
            </span>
            {unit ? <span className="text-base font-medium text-fg-muted">{unit}</span> : null}
          </div>

          {availability === 'stale' ? (
            <StaleDataNotice lastUpdatedAt={recordedAt} now={now} timeZone={timeZone} />
          ) : recordedAt ? (
            <p className="text-xs text-fg-muted">
              Recorded {formatRelativeTime(recordedAt, now)} ·{' '}
              {formatDateTime(recordedAt, timeZone)}
            </p>
          ) : null}
        </div>
      )}

      {footer ? <div className="border-t border-border pt-3 text-sm">{footer}</div> : null}
    </Card>
  );
}
