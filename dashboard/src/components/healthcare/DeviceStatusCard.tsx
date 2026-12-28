import { Cpu } from 'lucide-react';
import { UnavailableValue } from '@/components/common/UnavailableValue';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import type { Device, ElectrodeStatus, IanaTimeZone, SignalQuality } from '@/types';
import { DEFAULT_TIME_ZONE, formatDateTime, formatRelativeTime } from '@/utils/dateTime';
import { BatteryIndicator } from './BatteryIndicator';
import { ConnectionIndicator } from './ConnectionIndicator';
import { ElectrodeStatusIndicator } from './ElectrodeStatusIndicator';
import { SignalQualityIndicator } from './SignalQualityIndicator';

export interface DeviceStatusCardProps {
  device: Device | null;
  electrodeStatus?: ElectrodeStatus | null;
  signalQuality?: SignalQuality | null;
  lowBattery?: boolean;
  now?: Date;
  timeZone?: IanaTimeZone;
  className?: string;
}

/**
 * Summarises wearable hardware status: connectivity, battery, electrode contact,
 * ECG signal quality, and sync timestamps.
 */
export function DeviceStatusCard({
  device,
  electrodeStatus = null,
  signalQuality = null,
  lowBattery = false,
  now,
  timeZone = DEFAULT_TIME_ZONE,
  className,
}: DeviceStatusCardProps) {
  if (!device) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Wearable device</CardTitle>
        </CardHeader>
        <CardContent>
          <UnavailableValue
            label="No wearable assigned"
            reason="Assign a monitoring jacket to view device status."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
            <Cpu aria-hidden="true" className="size-5" />
          </span>
          <div>
            <CardTitle>Wearable {device.serialNumber}</CardTitle>
            <CardDescription>
              {device.firmwareVersion
                ? `Firmware ${device.firmwareVersion}`
                : 'Firmware version unavailable'}
            </CardDescription>
          </div>
        </div>
        <ConnectionIndicator status={device.connectionStatus} />
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <BatteryIndicator percent={device.batteryLevelPercent} isLow={lowBattery} />
          <ElectrodeStatusIndicator state={electrodeStatus?.state ?? 'unknown'} />
          <SignalQualityIndicator
            level={signalQuality?.level ?? 'unknown'}
            motionInterferenceDetected={signalQuality?.motionInterferenceDetected ?? null}
          />
        </div>

        <dl className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-fg-muted">Last seen</dt>
            <dd className="mt-0.5 font-medium text-fg">
              {device.lastSeenAt ? (
                <>
                  {formatRelativeTime(device.lastSeenAt, now)}{' '}
                  <span className="font-normal text-fg-muted">
                    ({formatDateTime(device.lastSeenAt, timeZone)})
                  </span>
                </>
              ) : (
                <UnavailableValue compact label="Never seen" />
              )}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-fg-muted">Last microSD / cloud sync</dt>
            <dd className="mt-0.5 font-medium text-fg">
              {device.lastSyncAt ? (
                <>
                  {formatRelativeTime(device.lastSyncAt, now)}{' '}
                  <span className="font-normal text-fg-muted">
                    ({formatDateTime(device.lastSyncAt, timeZone)})
                  </span>
                </>
              ) : (
                <UnavailableValue compact label="Not synced yet" />
              )}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
