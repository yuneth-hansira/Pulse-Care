import { HelpCircle, Wifi, WifiOff } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge';
import type { DeviceConnectionStatus, IsoDateTimeString } from '@/types';
import { formatRelativeTime } from '@/utils/dateTime';

export interface ConnectionIndicatorProps {
  status: DeviceConnectionStatus;
  lastSeenAt?: IsoDateTimeString | null;
  now?: Date;
  showLastSeen?: boolean;
  className?: string;
}

const CONFIG: Record<
  DeviceConnectionStatus,
  { label: string; tone: StatusTone; icon: LucideIcon }
> = {
  connected: { label: 'Wearable connected', tone: 'success', icon: Wifi },
  disconnected: { label: 'Wearable disconnected', tone: 'critical', icon: WifiOff },
  unknown: { label: 'Connection unknown', tone: 'neutral', icon: HelpCircle },
};

export function ConnectionIndicator({
  status,
  lastSeenAt,
  now,
  showLastSeen = false,
  className,
}: ConnectionIndicatorProps) {
  const { label, tone, icon: Icon } = CONFIG[status];

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <StatusBadge
        tone={tone}
        icon={<Icon aria-hidden="true" className="size-3.5" />}
        className={className}
      >
        {label}
      </StatusBadge>
      {showLastSeen && lastSeenAt ? (
        <span className="text-xs text-fg-muted">
          Last seen {formatRelativeTime(lastSeenAt, now)}
        </span>
      ) : null}
    </span>
  );
}
