import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import type { NotificationSeverity } from '@/types';
import { cn } from '@/utils/cn';

export interface NotificationBannerProps {
  severity?: NotificationSeverity;
  title: string;
  message?: string;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const STYLES: Record<
  NotificationSeverity,
  { container: string; iconColor: string; icon: LucideIcon }
> = {
  info: {
    container: 'border-primary/25 bg-info-soft text-fg',
    iconColor: 'text-primary',
    icon: Info,
  },
  success: {
    container: 'border-success/25 bg-success-soft text-fg',
    iconColor: 'text-success',
    icon: CheckCircle2,
  },
  warning: {
    container: 'border-warning/30 bg-warning-soft text-fg',
    iconColor: 'text-warning',
    icon: AlertTriangle,
  },
  critical: {
    container: 'border-critical/30 bg-critical-soft text-fg',
    iconColor: 'text-critical',
    icon: OctagonAlert,
  },
};

/**
 * Inline status or recovery notification banner.
 * Uses `role="status"` for routine/recovery updates and `role="alert"` for critical notices.
 */
export function NotificationBanner({
  severity = 'info',
  title,
  message,
  action,
  onDismiss,
  className,
}: NotificationBannerProps) {
  const { container, iconColor, icon: Icon } = STYLES[severity];

  return (
    <div
      role={severity === 'critical' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-control border p-4 text-sm',
        container,
        className,
      )}
    >
      <Icon aria-hidden="true" className={cn('mt-0.5 size-5 shrink-0', iconColor)} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-semibold text-fg">{title}</p>
        {message ? <p className="text-fg-muted">{message}</p> : null}
        {action ? <div className="pt-2">{action}</div> : null}
      </div>
      {onDismiss ? (
        <IconButton
          aria-label="Dismiss notification"
          icon={<X aria-hidden="true" className="size-4" />}
          onClick={onDismiss}
          className="-mt-1.5 -mr-1.5 size-9"
        />
      ) : null}
    </div>
  );
}
