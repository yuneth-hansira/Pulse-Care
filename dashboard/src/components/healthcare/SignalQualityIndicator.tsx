import { Activity, AlertTriangle, HelpCircle, Signal, SignalLow } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge';
import type { SignalQualityLevel } from '@/types';

export interface SignalQualityIndicatorProps {
  level: SignalQualityLevel;
  motionInterferenceDetected?: boolean | null;
  className?: string;
}

const CONFIG: Record<SignalQualityLevel, { label: string; tone: StatusTone; icon: LucideIcon }> = {
  good: { label: 'Good ECG signal', tone: 'success', icon: Signal },
  acceptable: { label: 'Acceptable ECG signal', tone: 'info', icon: Signal },
  poor: { label: 'Poor ECG signal', tone: 'warning', icon: SignalLow },
  unusable: { label: 'Unusable ECG signal', tone: 'critical', icon: AlertTriangle },
  unknown: { label: 'Signal quality unknown', tone: 'neutral', icon: HelpCircle },
};

/**
 * Displays the signal quality level as reported by the wearable/backend.
 * Does not compute thresholds or clinical interpretations.
 */
export function SignalQualityIndicator({
  level,
  motionInterferenceDetected = null,
  className,
}: SignalQualityIndicatorProps) {
  const { label, tone, icon: Icon } = CONFIG[level];

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <StatusBadge
        tone={tone}
        icon={<Icon aria-hidden="true" className="size-3.5" />}
        className={className}
      >
        {label}
      </StatusBadge>
      {motionInterferenceDetected ? (
        <StatusBadge tone="warning" icon={<Activity aria-hidden="true" className="size-3.5" />}>
          Motion interference
        </StatusBadge>
      ) : null}
    </span>
  );
}
