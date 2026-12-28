import { Battery, BatteryLow, BatteryMedium, BatteryWarning } from 'lucide-react';
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge';
import { formatBatteryPercent } from '@/utils/measurements';

export interface BatteryIndicatorProps {
  /** Battery percentage reported by the wearable, or `null` when unavailable. */
  percent: number | null;
  /** True when the device/backend has raised a low-battery condition. */
  isLow?: boolean;
  className?: string;
}

export function BatteryIndicator({ percent, isLow = false, className }: BatteryIndicatorProps) {
  const formatted = formatBatteryPercent(percent);

  if (!formatted.available || percent === null) {
    return (
      <StatusBadge
        tone="neutral"
        icon={<Battery aria-hidden="true" className="size-3.5" />}
        className={className}
      >
        Battery unavailable
      </StatusBadge>
    );
  }

  let tone: StatusTone = 'success';
  let Icon = Battery;

  if (isLow) {
    tone = 'warning';
    Icon = BatteryWarning;
  } else if (percent < 25) {
    tone = 'warning';
    Icon = BatteryLow;
  } else if (percent < 50) {
    tone = 'neutral';
    Icon = BatteryMedium;
  }

  return (
    <StatusBadge
      tone={tone}
      icon={<Icon aria-hidden="true" className="size-3.5" />}
      className={className}
    >
      {isLow ? `Low battery (${formatted.text})` : `Battery ${formatted.text}`}
    </StatusBadge>
  );
}
