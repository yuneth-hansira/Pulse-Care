import { AlertTriangle, CheckCircle2, HelpCircle, Unplug } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { StatusBadge, type StatusTone } from '@/components/ui/StatusBadge';
import type { ElectrodeContactState } from '@/types';

export interface ElectrodeStatusIndicatorProps {
  state: ElectrodeContactState;
  className?: string;
}

/**
 * Reports AD8232 electrode contact state only.
 * Intentionally never claims to detect anatomical electrode placement.
 */
const CONFIG: Record<ElectrodeContactState, { label: string; tone: StatusTone; icon: LucideIcon }> =
  {
    connected: { label: 'Electrode connected', tone: 'success', icon: CheckCircle2 },
    disconnected: { label: 'Electrode disconnected', tone: 'critical', icon: Unplug },
    unreliable: { label: 'Unreliable electrode contact', tone: 'warning', icon: AlertTriangle },
    unknown: { label: 'Electrode status unknown', tone: 'neutral', icon: HelpCircle },
  };

export function ElectrodeStatusIndicator({ state, className }: ElectrodeStatusIndicatorProps) {
  const { label, tone, icon: Icon } = CONFIG[state];

  return (
    <StatusBadge
      tone={tone}
      icon={<Icon aria-hidden="true" className="size-3.5" />}
      className={className}
    >
      {label}
    </StatusBadge>
  );
}
