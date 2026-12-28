import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import type { IanaTimeZone, Notification, NotificationSeverity } from '@/types';
import { DEFAULT_TIME_ZONE, formatDateTime, formatRelativeTime } from '@/utils/dateTime';
import { cn } from '@/utils/cn';

export interface NotificationItemProps {
  notification: Notification;
  now?: Date;
  timeZone?: IanaTimeZone;
  action?: ReactNode;
  className?: string;
}

const SEVERITY_ICON: Record<NotificationSeverity, { icon: LucideIcon; color: string }> = {
  info: { icon: Info, color: 'text-primary bg-info-soft' },
  success: { icon: CheckCircle2, color: 'text-success bg-success-soft' },
  warning: { icon: AlertTriangle, color: 'text-warning bg-warning-soft' },
  critical: { icon: OctagonAlert, color: 'text-critical bg-critical-soft' },
};

const CATEGORY_LABELS: Record<Notification['category'], string> = {
  device: 'Device',
  blood_pressure: 'Blood pressure',
  sos: 'SOS',
  alert: 'Alert',
  system: 'System',
};

export function NotificationItem({
  notification,
  now,
  timeZone = DEFAULT_TIME_ZONE,
  action,
  className,
}: NotificationItemProps) {
  const { icon: Icon, color } = SEVERITY_ICON[notification.severity];
  const isUnread = notification.readAt === null;

  return (
    <article
      className={cn(
        'flex items-start gap-3.5 rounded-control border p-4 transition-colors',
        isUnread ? 'border-primary/25 bg-surface' : 'border-border bg-surface-subtle',
        className,
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full',
          color,
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-semibold text-fg">{notification.title}</h4>
          <StatusBadge tone="neutral">{CATEGORY_LABELS[notification.category]}</StatusBadge>
          {isUnread ? <StatusBadge tone="info">Unread</StatusBadge> : null}
        </div>
        <p className="text-sm text-fg-muted">{notification.message}</p>
        <p className="text-xs text-fg-muted">
          {formatRelativeTime(notification.createdAt, now)} ·{' '}
          {formatDateTime(notification.createdAt, timeZone)}
        </p>
        {action ? <div className="pt-2">{action}</div> : null}
      </div>
    </article>
  );
}
