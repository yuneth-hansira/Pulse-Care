import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ActivityReading, IanaTimeZone } from '@/types';
import { DEFAULT_TIME_ZONE, formatDateTime, formatTime } from '@/utils/dateTime';
import { ChartCard } from './ChartCard';

export interface ActivityChartProps {
  readings: ActivityReading[];
  timeZone?: IanaTimeZone;
  loading?: boolean;
  title?: string;
  className?: string;
}

interface ActivityPoint {
  timeLabel: string;
  fullTime: string;
  steps: number | null;
}

export function ActivityChart({
  readings,
  timeZone = DEFAULT_TIME_ZONE,
  loading = false,
  title = 'Activity trend',
  className,
}: ActivityChartProps) {
  const data: ActivityPoint[] = readings.map((reading) => ({
    timeLabel: formatTime(reading.recordedAt, timeZone),
    fullTime: formatDateTime(reading.recordedAt, timeZone),
    steps: reading.steps,
  }));

  const validValues = readings
    .map((reading) => reading.steps)
    .filter((value): value is number => typeof value === 'number' && Number.isFinite(value));
  const missingCount = readings.length - validValues.length;
  const totalSteps = validValues.reduce((sum, value) => sum + value, 0);

  const accessibleSummary =
    validValues.length === 0
      ? `${title}: no activity measurements available.`
      : `${title}: ${totalSteps} total steps across ${validValues.length} recorded intervals${missingCount > 0 ? `, with ${missingCount} unavailable interval${missingCount === 1 ? '' : 's'}` : ''}.`;

  const footnote =
    missingCount > 0
      ? `${missingCount} interval${missingCount === 1 ? '' : 's'} had no movement data and ${missingCount === 1 ? 'is' : 'are'} left blank rather than displayed as zero.`
      : 'Derived from wearable MPU6050 movement sensor (steps per interval).';

  return (
    <ChartCard
      title={title}
      description="Movement intervals (steps)"
      accessibleSummary={accessibleSummary}
      footnote={footnote}
      loading={loading}
      isEmpty={readings.length === 0 || validValues.length === 0}
      emptyTitle="No activity data"
      emptyDescription="Movement summaries from the wearable sensor will appear here."
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="timeLabel"
            tick={{ fill: 'var(--color-fg-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-border)' }}
          />
          <YAxis
            width={52}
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
              const first = payload?.[0]?.payload as ActivityPoint | undefined;
              return first?.fullTime ?? '';
            }}
            formatter={(value) => {
              if (typeof value === 'number') return [`${value} steps`, 'Activity'];
              return ['Unavailable', 'Activity'];
            }}
          />
          <Bar
            dataKey="steps"
            name="Steps"
            fill="var(--color-accent)"
            radius={[6, 6, 0, 0]}
            maxBarSize={40}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
