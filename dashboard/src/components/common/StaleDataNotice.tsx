import { Clock } from 'lucide-react';
import { DEFAULT_TIME_ZONE, formatDateTime, formatRelativeTime } from '@/utils/dateTime';
import type { IanaTimeZone, IsoDateTimeString } from '@/types';
import { cn } from '@/utils/cn';

export interface StaleDataNoticeProps {
  lastUpdatedAt: IsoDateTimeString | null;
  now?: Date;
  timeZone?: IanaTimeZone;
  label?: string;
  className?: string;
}

/**
 * Flags data that is still displayed for context but older than expected.
 */
export function StaleDataNotice({
  lastUpdatedAt,
  now,
  timeZone = DEFAULT_TIME_ZONE,
  label = 'Reading may be outdated',
  className,
}: StaleDataNoticeProps) {
  const detail = lastUpdatedAt
    ? `${formatRelativeTime(lastUpdatedAt, now)} (${formatDateTime(lastUpdatedAt, timeZone)})`
    : 'Last update time unknown';

  return (
    <div
      role="status"
      className={cn(
        'inline-flex flex-wrap items-center gap-1.5 rounded-control border border-warning/30 bg-warning-soft px-3 py-1.5 text-xs font-medium text-fg',
        className,
      )}
    >
      <Clock aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
      <span className="font-semibold text-warning">{label}:</span>
      <span>{detail}</span>
    </div>
  );
}
