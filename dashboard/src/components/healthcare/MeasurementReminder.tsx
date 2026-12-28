import { AlertTriangle, CalendarClock, CheckCircle2, Clock, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { UnavailableValue } from '@/components/common/UnavailableValue';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge';
import type {
  BloodPressureReading,
  BloodPressureScheduleStatus,
  IanaTimeZone,
  IsoDateTimeString,
} from '@/types';
import {
  DEFAULT_TIME_ZONE,
  formatDateTime,
  formatDurationMinutes,
  parseIsoDateTime,
} from '@/utils/dateTime';
import { formatBloodPressure } from '@/utils/measurements';

export interface MeasurementReminderProps {
  status: BloodPressureScheduleStatus;
  patientName?: string;
  lastReading?: BloodPressureReading | null;
  nextScheduledAt?: IsoDateTimeString | null;
  now?: Date;
  timeZone?: IanaTimeZone;
  onRecordClick?: () => void;
  className?: string;
}

const STATUS_CONFIG: Record<
  BloodPressureScheduleStatus,
  { label: string; tone: StatusTone; icon: LucideIcon }
> = {
  upcoming: { label: 'Upcoming', tone: 'info', icon: CalendarClock },
  due: { label: 'Due now', tone: 'warning', icon: Clock },
  overdue: { label: 'Overdue', tone: 'critical', icon: AlertTriangle },
  completed: { label: 'Completed', tone: 'success', icon: CheckCircle2 },
  not_configured: { label: 'Schedule not configured', tone: 'neutral', icon: CalendarClock },
};

/**
 * Reusable blood pressure measurement reminder card prepared for all five
 * schedule states. Full clinician schedule calculation belongs to Phase 4.
 */
export function MeasurementReminder({
  status,
  patientName,
  lastReading = null,
  nextScheduledAt = null,
  now = new Date(),
  timeZone = DEFAULT_TIME_ZONE,
  onRecordClick,
  className,
}: MeasurementReminderProps) {
  const { label, tone, icon: Icon } = STATUS_CONFIG[status];
  const lastBp = lastReading
    ? formatBloodPressure(lastReading.systolicMmHg, lastReading.diastolicMmHg)
    : null;

  const nextDate = parseIsoDateTime(nextScheduledAt);
  const diffMinutes = nextDate ? (nextDate.getTime() - now.getTime()) / 60_000 : null;

  let timingLabel = 'No schedule configured by clinician yet.';
  if (status === 'not_configured') {
    timingLabel = 'A clinician has not configured a measurement schedule yet.';
  } else if (nextDate && diffMinutes !== null) {
    if (status === 'overdue' && diffMinutes < 0) {
      timingLabel = `Overdue by ${formatDurationMinutes(Math.abs(diffMinutes))}`;
    } else if (status === 'due') {
      timingLabel = 'Measurement window is open now';
    } else if (diffMinutes > 0) {
      timingLabel = `Due in ${formatDurationMinutes(diffMinutes)}`;
    } else {
      timingLabel = 'Scheduled measurement completed';
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div>
          <CardTitle>Blood pressure measurement</CardTitle>
          {patientName ? <p className="text-sm text-fg-muted">{patientName}</p> : null}
        </div>
        <StatusBadge tone={tone} icon={<Icon aria-hidden="true" className="size-3.5" />}>
          {label}
        </StatusBadge>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-control border border-border bg-surface-subtle p-3.5">
          <p className="text-xs font-medium text-fg-muted">Last recorded (manual entry)</p>
          {lastBp?.available && lastReading ? (
            <div className="mt-1 space-y-0.5">
              <p className="text-2xl font-semibold text-fg tabular-nums">
                {lastBp.value}{' '}
                <span className="text-sm font-normal text-fg-muted">{lastBp.unit}</span>
              </p>
              <p className="text-xs text-fg-muted">
                {formatDateTime(lastReading.measuredAt, timeZone)}
              </p>
            </div>
          ) : (
            <div className="mt-1">
              <UnavailableValue compact label="No measurement recorded" />
            </div>
          )}
        </div>

        <div className="rounded-control border border-border bg-surface-subtle p-3.5">
          <p className="text-xs font-medium text-fg-muted">Next scheduled</p>
          {status === 'not_configured' || !nextScheduledAt ? (
            <p className="mt-1.5 text-sm text-fg-muted">{timingLabel}</p>
          ) : (
            <div className="mt-1 space-y-0.5">
              <p className="text-base font-semibold text-fg">
                {formatDateTime(nextScheduledAt, timeZone)}
              </p>
              <p
                className={
                  status === 'overdue'
                    ? 'text-xs font-semibold text-critical'
                    : status === 'due'
                      ? 'text-xs font-semibold text-warning'
                      : 'text-xs text-fg-muted'
                }
              >
                {timingLabel}
              </p>
            </div>
          )}
        </div>
      </CardContent>

      {onRecordClick ? (
        <CardFooter>
          <p className="text-xs text-fg-muted">
            Measured using an external blood pressure monitor.
          </p>
          <Button
            variant={status === 'overdue' || status === 'due' ? 'primary' : 'secondary'}
            onClick={onRecordClick}
            leftIcon={<Plus aria-hidden="true" className="size-4" />}
          >
            Record measurement
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
