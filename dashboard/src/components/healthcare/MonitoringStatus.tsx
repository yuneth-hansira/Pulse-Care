import { Activity, AlertTriangle, CheckCircle2, HelpCircle, OctagonAlert } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type {
  DataAvailability,
  DeviceConnectionStatus,
  ElectrodeContactState,
  IanaTimeZone,
  IsoDateTimeString,
  SignalQualityLevel,
} from '@/types';
import { DEFAULT_TIME_ZONE, formatDateTime, formatRelativeTime } from '@/utils/dateTime';
import { cn } from '@/utils/cn';
import { ConnectionIndicator } from './ConnectionIndicator';
import { ElectrodeStatusIndicator } from './ElectrodeStatusIndicator';
import { SignalQualityIndicator } from './SignalQualityIndicator';

export interface MonitoringStatusProps {
  connectionStatus: DeviceConnectionStatus;
  electrodeState: ElectrodeContactState;
  signalQuality: SignalQualityLevel;
  availability: DataAvailability;
  motionInterferenceDetected?: boolean | null;
  lastUpdatedAt?: IsoDateTimeString | null;
  now?: Date;
  timeZone?: IanaTimeZone;
  className?: string;
}

/**
 * High-level technical monitoring status summary (connectivity, electrode contact,
 * signal quality, and data freshness). Reports device status only — never clinical diagnosis.
 */
export function MonitoringStatus({
  connectionStatus,
  electrodeState,
  signalQuality,
  availability,
  motionInterferenceDetected = null,
  lastUpdatedAt = null,
  now,
  timeZone = DEFAULT_TIME_ZONE,
  className,
}: MonitoringStatusProps) {
  let heading = 'Monitoring active';
  let summary = 'Wearable is connected and transmitting ECG data.';
  let toneClasses = 'bg-success-soft text-success';
  let Icon = CheckCircle2;

  if (connectionStatus === 'disconnected') {
    heading = 'Wearable disconnected';
    summary =
      'Live updates are unavailable while the wearable is disconnected. Local microSD recording remains independent.';
    toneClasses = 'bg-critical-soft text-critical';
    Icon = OctagonAlert;
  } else if (electrodeState === 'disconnected') {
    heading = 'Electrode contact lost';
    summary =
      'Electrode contact was lost. Check electrode attachment to resume reliable ECG capture.';
    toneClasses = 'bg-critical-soft text-critical';
    Icon = OctagonAlert;
  } else if (
    electrodeState === 'unreliable' ||
    signalQuality === 'poor' ||
    signalQuality === 'unusable' ||
    motionInterferenceDetected
  ) {
    heading = 'Signal attention needed';
    summary = motionInterferenceDetected
      ? 'Movement-related interference detected in the ECG signal.'
      : 'ECG signal quality or electrode contact is currently degraded.';
    toneClasses = 'bg-warning-soft text-warning';
    Icon = AlertTriangle;
  } else if (availability === 'stale') {
    heading = 'Data update delayed';
    summary = 'Showing the last received monitoring state; newer readings have not arrived yet.';
    toneClasses = 'bg-warning-soft text-warning';
    Icon = Activity;
  } else if (
    availability === 'unavailable' ||
    connectionStatus === 'unknown' ||
    electrodeState === 'unknown' ||
    signalQuality === 'unknown'
  ) {
    heading = 'Monitoring status unavailable';
    summary = 'Waiting for telemetry from the wearable device.';
    toneClasses = 'bg-background text-fg-muted';
    Icon = HelpCircle;
  }

  return (
    <Card className={cn('space-y-4', className)}>
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-full',
            toneClasses,
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-base font-semibold text-fg">{heading}</h3>
          <p className="text-sm text-fg-muted">{summary}</p>
          {lastUpdatedAt ? (
            <p className="text-xs text-fg-muted">
              Updated {formatRelativeTime(lastUpdatedAt, now)} ·{' '}
              {formatDateTime(lastUpdatedAt, timeZone)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-border pt-3.5">
        <ConnectionIndicator status={connectionStatus} />
        <ElectrodeStatusIndicator state={electrodeState} />
        <SignalQualityIndicator
          level={signalQuality}
          motionInterferenceDetected={motionInterferenceDetected}
        />
      </div>
    </Card>
  );
}
