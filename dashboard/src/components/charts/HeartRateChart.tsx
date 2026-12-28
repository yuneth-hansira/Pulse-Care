import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { HeartRateReading, IanaTimeZone } from '@/types';
import { DEFAULT_TIME_ZONE, formatDateTime, formatTime } from '@/utils/dateTime';
import { ChartCard } from './ChartCard';

export interface HeartRateChartProps {
  readings: HeartRateReading[];
  timeZone?: IanaTimeZone;
  loading?: boolean;
  title?: string;
  className?: string;
}

interface HeartRatePoint {
  timeLabel: string;
  fullTime: string;
  bpm: number | null;
}

export function HeartRateChart({
  readings,
  timeZone = DEFAULT_TIME_ZONE,
  loading = false,
  title = 'Heart rate trend',
  className,
}: HeartRateChartProps) {
  const data: HeartRatePoint[] = readings.map((reading) => ({
    timeLabel: formatTime(reading.recordedAt, timeZone),
    fullTime: formatDateTime(reading.recordedAt, timeZone),
    bpm: reading.bpm,
  }));

  const validValues = readings
    .map((reading) => reading.bpm)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  const missingCount = readings.length - validValues.length;

  const accessibleSummary =
    validValues.length === 0
      ? `${title}: no valid heart rate measurements available.`
      : `${title}: ${validValues.length} recorded values ranging from ${Math.min(...validValues)} to ${Math.max(...validValues)} bpm${missingCount > 0 ? `, with ${missingCount} missing interval${missingCount === 1 ? '' : 's'}` : ''}.`;

  const footnote =
    missingCount > 0
      ? `${missingCount} interval${missingCount === 1 ? '' : 's'} had unavailable readings and ${missingCount === 1 ? 'is' : 'are'} shown as gaps rather than connected lines.`
      : 'Units: beats per minute (bpm).';

  return (
    <ChartCard
      title={title}
      description="Beats per minute (bpm)"
      accessibleSummary={accessibleSummary}
      footnote={footnote}
      loading={loading}
      isEmpty={readings.length === 0 || validValues.length === 0}
      emptyTitle="No heart rate readings"
      emptyDescription={
        missingCount > 0
          ? 'Readings were unavailable during the selected period.'
          : 'Heart rate trends will appear here once wearable telemetry is received.'
      }
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="timeLabel"
            tick={{ fill: 'var(--color-fg-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-border)' }}
            minTickGap={24}
          />
          <YAxis
            unit=" bpm"
            width={62}
            domain={['dataMin - 8', 'dataMax + 8']}
            tick={{ fill: 'var(--color-fg-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              borderRadius: '0.75rem',
              fontSize: '0.875rem',
              color: 'var(--color-fg)',
            }}
            labelFormatter={(_label, payload) => {
              const first = payload?.[0]?.payload as HeartRatePoint | undefined;
              return first?.fullTime ?? '';
            }}
            formatter={(value) => {
              if (typeof value === 'number') return [`${value} bpm`, 'Heart rate'];
              return ['Unavailable', 'Heart rate'];
            }}
          />
          <Line
            type="monotone"
            dataKey="bpm"
            name="Heart rate"
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: 'var(--color-primary)', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: 'var(--color-primary)' }}
            // Never bridge missing readings with a misleading continuous line.
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
