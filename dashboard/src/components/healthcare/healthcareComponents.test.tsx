import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AlertBanner } from '@/components/common/AlertBanner';
import { NotificationBanner } from '@/components/common/NotificationBanner';
import { MOCK_REFERENCE_DATE } from '@/mocks/dataset';
import type { BloodPressureScheduleStatus, ElectrodeContactState } from '@/types';
import { BatteryIndicator } from './BatteryIndicator';
import { ElectrodeStatusIndicator } from './ElectrodeStatusIndicator';
import { MeasurementReminder } from './MeasurementReminder';
import { VitalSignCard } from './VitalSignCard';

describe('healthcare presentation components and banners', () => {
  it('never displays unavailable readings as zero in VitalSignCard or BatteryIndicator', () => {
    render(
      <div>
        <VitalSignCard
          title="Heart rate"
          value={null}
          unit="bpm"
          availability="unavailable"
          unavailableReason="Electrode contact lost."
        />
        <BatteryIndicator percent={null} />
      </div>,
    );

    expect(screen.getByText('Reading unavailable')).toBeInTheDocument();
    expect(screen.getByText('Battery unavailable')).toBeInTheDocument();
    expect(screen.queryByText(/^0\b/)).not.toBeInTheDocument();
  });

  it('displays stale notice when VitalSignCard availability is stale', () => {
    render(
      <VitalSignCard
        title="Heart rate"
        value="74"
        unit="bpm"
        availability="stale"
        recordedAt="2026-12-28T08:00:00+05:30"
        now={MOCK_REFERENCE_DATE}
      />,
    );

    expect(screen.getByText('74')).toBeInTheDocument();
    expect(screen.getByText(/Reading may be outdated/)).toBeInTheDocument();
  });

  it.each<[ElectrodeContactState, string]>([
    ['connected', 'Electrode connected'],
    ['disconnected', 'Electrode disconnected'],
    ['unreliable', 'Unreliable electrode contact'],
    ['unknown', 'Electrode status unknown'],
  ])(
    'renders electrode state "%s" accurately without claiming anatomical placement',
    (state, label) => {
      render(<ElectrodeStatusIndicator state={state} />);
      expect(screen.getByText(label)).toBeInTheDocument();
      expect(screen.queryByText(/anatomical|placement/i)).not.toBeInTheDocument();
    },
  );

  it.each<[BloodPressureScheduleStatus, string]>([
    ['upcoming', 'Upcoming'],
    ['due', 'Due now'],
    ['overdue', 'Overdue'],
    ['completed', 'Completed'],
    ['not_configured', 'Schedule not configured'],
  ])('renders MeasurementReminder for state "%s"', async (status, badgeLabel) => {
    const user = userEvent.setup();
    const onRecord = vi.fn();

    render(
      <MeasurementReminder
        status={status}
        nextScheduledAt={status === 'not_configured' ? null : '2026-12-28T08:00:00+05:30'}
        now={MOCK_REFERENCE_DATE}
        onRecordClick={onRecord}
      />,
    );

    expect(screen.getByText(badgeLabel)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Record measurement/i }));
    expect(onRecord).toHaveBeenCalledTimes(1);
  });

  it('renders NotificationBanner (dismissible) and AlertBanner (persistent role=alert)', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <div>
        <NotificationBanner
          severity="success"
          title="Electrode contact restored"
          message="Reliable contact resumed."
          onDismiss={onDismiss}
        />
        <AlertBanner
          severity="critical"
          title="Electrode disconnected"
          description="Check wearable electrode contact."
        />
      </div>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Electrode contact restored');
    expect(screen.getByRole('alert')).toHaveTextContent('Electrode disconnected');

    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
