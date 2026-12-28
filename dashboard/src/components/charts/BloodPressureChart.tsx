import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BloodPressureReading, IanaTimeZone } from '@/types';
import { DEFAULT_TIME_ZONE, formatDateTime, formatShortDateTime } from '@/utils/dateTime';
import { ChartCard } from './ChartCard';

export interface BloodPressureChartProps {
  readings: BloodPressureReading[];
  timeZone?: IanaTimeZone;
  loading?: boolean;
  title?: string;
  className?: string;
}

interface BloodPressurePoint {
  dateLabel: string;
  fullTime: string;
  systolic: number;
  diastolic: number;
}

export function BloodPressureChart({
  readings,
  timeZone = DEFAULT_TIME_ZONE,
  loading = false,
  title = 'Blood pressure history',
  className,
}: BloodPressureChartProps) {
  const sorted = [...readings].sort(
    (a, b) => new Date(a.measuredAt).getTime() - new Date(b.measuredAt).getTime(),
  );

  const data: BloodPressurePoint[] = sorted.map((reading) => ({
    dateLabel: formatShortDateTime(reading.measuredAt, timeZone),
    fullTime: formatDateTime(reading.measuredAt, timeZone),
    systolic: reading.systolicMmHg,
    diastolic: reading.diastolicMmHg,
  }));

  const latest = sorted[sorted.length - 1];
  const accessibleSummary =
    sorted.length === 0 || !latest
      ? `${title}: no manually entered blood pressure measurements recorded.`
      : `${title}: ${sorted.length} manual readings. Most recent reading ${latest.systolicMmHg}/${latest.diastolicMmHg} mmHg recorded on ${formatDateTime(latest.measuredAt, timeZone)}.`;

  return (
    <ChartCard
      title={title}
      description="Manual external cuff readings (mmHg)"
      accessibleSummary={accessibleSummary}
      footnote="Source: manual entry from an external blood pressure monitor (mmHg)."
      loading={loading}
      isEmpty={sorted.length === 0}
      emptyTitle="No blood pressure readings"
      emptyDescription="Manually recorded systolic and diastolic readings will appear here."
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="dateLabel"
            tick={{ fill: 'var(--color-fg-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--color-border)' }}
            minTickGap={28}
          />
          <YAxis
            unit=" mmHg"
            width={72}
            domain={['dataMin - 10', 'dataMax + 10']}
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
              const first = payload?.[0]?.payload as BloodPressurePoint | undefined;
              return first?.fullTime ?? '';
            }}
            formatter={(value, name) => {
              if (typeof value === 'number') return [`${value} mmHg`, String(name)];
              return ['Unavailable', String(name)];
            }}
          />
          <Legend wrapperStyle={{ fontSize: '0.75rem', paddingTop: '0.5rem' }} />
          <Line
            type="monotone"
            dataKey="systolic"
            name="Systolic"
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: 'var(--color-primary)', strokeWidth: 0 }}
            connectNulls={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="diastolic"
            name="Diastolic"
            stroke="var(--color-accent)"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: 'var(--color-accent)', strokeWidth: 0 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
