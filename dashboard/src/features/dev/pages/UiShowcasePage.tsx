import { Activity, ArrowLeft, Bell, HeartPulse, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ActivityChart } from '@/components/charts/ActivityChart';
import { BloodPressureChart } from '@/components/charts/BloodPressureChart';
import { HeartRateChart } from '@/components/charts/HeartRateChart';
import { AlertBanner } from '@/components/common/AlertBanner';
import { BrandMark } from '@/components/common/BrandMark';
import { DevelopmentBanner } from '@/components/common/DevelopmentBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { NotificationBanner } from '@/components/common/NotificationBanner';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { PageHeader } from '@/components/common/PageHeader';
import { StaleDataNotice } from '@/components/common/StaleDataNotice';
import { UnavailableValue } from '@/components/common/UnavailableValue';
import { BatteryIndicator } from '@/components/healthcare/BatteryIndicator';
import { ConnectionIndicator } from '@/components/healthcare/ConnectionIndicator';
import { DeviceStatusCard } from '@/components/healthcare/DeviceStatusCard';
import { ElectrodeStatusIndicator } from '@/components/healthcare/ElectrodeStatusIndicator';
import { MeasurementReminder } from '@/components/healthcare/MeasurementReminder';
import { MonitoringStatus } from '@/components/healthcare/MonitoringStatus';
import { NotificationItem } from '@/components/healthcare/NotificationItem';
import { VitalSignCard } from '@/components/healthcare/VitalSignCard';
import { SignalQualityIndicator } from '@/components/healthcare/SignalQualityIndicator';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { IconButton } from '@/components/ui/IconButton';
import { Input } from '@/components/ui/Input';
import { ResponsiveCardList } from '@/components/ui/ResponsiveCardList';
import { SearchInput } from '@/components/ui/SearchInput';
import { Select } from '@/components/ui/Select';
import { Sheet } from '@/components/ui/Sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tabs } from '@/components/ui/Tabs';
import { Textarea } from '@/components/ui/Textarea';
import { ROUTES } from '@/constants/routes';
import { getScenarioDataset, MOCK_REFERENCE_DATE, PRIMARY_PATIENT_ID } from '@/mocks/dataset';
import {
  MOCK_SCENARIOS,
  type MockScenarioId,
  resetMockConfig,
  updateMockConfig,
} from '@/mocks/scenarios';
import { createDevSession } from '@/services/auth/devSession';
import { useMockConfig } from '@/services/queries/useMockConfig';
import {
  useActivityQuery,
  useBloodPressureQuery,
  useHeartRateQuery,
  usePatientDeviceOverviewQuery,
} from '@/services/queries/usePulseCareQueries';
import type { BloodPressureScheduleStatus, Device } from '@/types';
import { formatDateTime } from '@/utils/dateTime';
import { formatBloodPressure, formatHeartRate } from '@/utils/measurements';

const THEME_SWATCHES = [
  { name: 'Primary Blue', token: '--color-primary', hex: '#2563EB', swatchClass: 'bg-primary' },
  {
    name: 'Secondary Blue',
    token: '--color-secondary',
    hex: '#60A5FA',
    swatchClass: 'bg-secondary',
  },
  { name: 'Background', token: '--color-background', hex: '#F4F8FD', swatchClass: 'bg-background' },
  { name: 'Surface', token: '--color-surface', hex: '#FFFFFF', swatchClass: 'bg-surface' },
  { name: 'Primary Text', token: '--color-fg', hex: '#172B4D', swatchClass: 'bg-fg' },
  { name: 'Secondary Text', token: '--color-fg-muted', hex: '#52647A', swatchClass: 'bg-fg-muted' },
  { name: 'Accent Teal', token: '--color-accent', hex: '#0D9488', swatchClass: 'bg-accent' },
  { name: 'Success', token: '--color-success', hex: '#15803D', swatchClass: 'bg-success' },
  { name: 'Warning', token: '--color-warning', hex: '#B45309', swatchClass: 'bg-warning' },
  { name: 'Critical', token: '--color-critical', hex: '#DC2626', swatchClass: 'bg-critical' },
  { name: 'Border', token: '--color-border', hex: '#DFE8F3', swatchClass: 'bg-border' },
] as const;

const BP_REMINDER_STATES: { value: BloodPressureScheduleStatus; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'due', label: 'Due now' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'completed', label: 'Completed' },
  { value: 'not_configured', label: 'Schedule not configured' },
];

const PREVIEW_SESSION = createDevSession('doctor');

export default function UiShowcasePage() {
  const mockConfig = useMockConfig();
  const [bpPreviewState, setBpPreviewState] = useState<BloodPressureScheduleStatus>('overdue');
  const [activeTab, setActiveTab] = useState('healthcare');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDismissibleNotice, setShowDismissibleNotice] = useState(true);
  const [forceLoading, setForceLoading] = useState(false);
  const [sampleSystolic, setSampleSystolic] = useState('125');
  const [sampleNotes, setSampleNotes] = useState('');
  const [sampleConsent, setSampleConsent] = useState(true);

  const snapshot = getScenarioDataset(mockConfig.scenarioId);
  const activeScenario =
    MOCK_SCENARIOS.find((item) => item.id === mockConfig.scenarioId) ?? MOCK_SCENARIOS[0];

  const heartRateQuery = useHeartRateQuery(PREVIEW_SESSION, PRIMARY_PATIENT_ID);
  const activityQuery = useActivityQuery(PREVIEW_SESSION, PRIMARY_PATIENT_ID);
  const bpQuery = useBloodPressureQuery(PREVIEW_SESSION, PRIMARY_PATIENT_ID);
  const deviceQuery = usePatientDeviceOverviewQuery(PREVIEW_SESSION, PRIMARY_PATIENT_ID);

  const heartRateReadings = heartRateQuery.data ?? [];
  const latestHeartRate = heartRateReadings[heartRateReadings.length - 1] ?? null;
  const formattedHr = formatHeartRate(latestHeartRate?.bpm);

  const bpReadings = bpQuery.data?.readings ?? [];
  const latestBp = bpReadings[bpReadings.length - 1] ?? null;
  const formattedBp = formatBloodPressure(latestBp?.systolicMmHg, latestBp?.diastolicMmHg);

  const filteredDevices = snapshot.devices.filter((device) =>
    device.serialNumber.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const deviceColumns: DataTableColumn<Device>[] = [
    {
      key: 'serial',
      header: 'Wearable serial',
      cell: (row) => <span className="font-semibold">{row.serialNumber}</span>,
    },
    {
      key: 'connection',
      header: 'Connectivity',
      cell: (row) => <ConnectionIndicator status={row.connectionStatus} />,
    },
    {
      key: 'battery',
      header: 'Battery',
      cell: (row) => (
        <BatteryIndicator
          percent={row.batteryLevelPercent}
          isLow={row.id === 'dev-001' ? snapshot.primaryLowBattery : false}
        />
      ),
    },
    {
      key: 'lastSync',
      header: 'Last sync',
      cell: (row) =>
        row.lastSyncAt ? (
          <span className="text-fg-muted">{formatDateTime(row.lastSyncAt)}</span>
        ) : (
          <UnavailableValue compact label="Not synced" />
        ),
    },
  ];

  const systolicError =
    sampleSystolic.trim() === ''
      ? 'Enter a systolic pressure value in mmHg.'
      : Number.isNaN(Number(sampleSystolic))
        ? 'Systolic pressure must be a numeric value.'
        : undefined;

  const isAnyQueryError =
    heartRateQuery.isError || activityQuery.isError || bpQuery.isError || deviceQuery.isError;

  return (
    <div className="min-h-dvh bg-background">
      <DevelopmentBanner />
      {mockConfig.scenarioId === 'internet_unavailable' ? <OfflineBanner /> : null}

      <header className="sticky top-0 z-10 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark />
            <StatusBadge tone="info" className="hidden sm:inline-flex">
              Dev UI Preview
            </StatusBadge>
          </div>
          <Link
            to={ROUTES.login}
            className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 text-sm font-medium text-fg-muted hover:bg-background hover:text-fg"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span>Back to login</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title="Design system & component preview"
          description="Development-only visual review of shared UI primitives, healthcare indicators, charts, and mock scenarios."
          actions={
            <Button
              variant="secondary"
              onClick={() => {
                resetMockConfig();
                setForceLoading(false);
              }}
              leftIcon={<RefreshCw aria-hidden="true" className="size-4" />}
            >
              Reset scenario
            </Button>
          }
        />

        {/* Scenario control bar */}
        <Card aria-labelledby="scenario-controls-heading">
          <CardHeader>
            <div className="space-y-0.5">
              <CardTitle id="scenario-controls-heading">Demonstration scenario</CardTitle>
              <CardDescription>
                Switch synthetic states to verify how cards, alerts, charts, and services respond.
              </CardDescription>
            </div>
            <StatusBadge tone="neutral">Asia/Colombo · 28 Dec 2026</StatusBadge>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <FormField label="Active scenario">
              {(fieldProps) => (
                <Select
                  {...fieldProps}
                  value={mockConfig.scenarioId}
                  onChange={(event) => {
                    const nextScenario = event.target.value as MockScenarioId;
                    updateMockConfig({ scenarioId: nextScenario });
                    if (nextScenario === 'overdue_bp') setBpPreviewState('overdue');
                    if (nextScenario === 'connected_recording') setBpPreviewState('upcoming');
                  }}
                  options={MOCK_SCENARIOS.map((item) => ({
                    value: item.id,
                    label: item.label,
                  }))}
                />
              )}
            </FormField>

            <div className="flex flex-col justify-end gap-1">
              <Checkbox
                label="Simulate backend error (503)"
                description="Triggers ErrorState on query-backed sections"
                checked={mockConfig.simulateServerError}
                onChange={(event) =>
                  updateMockConfig({ simulateServerError: event.target.checked })
                }
              />
            </div>

            <div className="flex flex-col justify-end gap-1">
              <Checkbox
                label="Preview loading skeletons"
                description="Shows skeleton loaders on cards and charts"
                checked={forceLoading}
                onChange={(event) => setForceLoading(event.target.checked)}
              />
            </div>
          </CardContent>

          {activeScenario ? (
            <p className="mt-4 rounded-control bg-surface-subtle px-3.5 py-2.5 text-sm text-fg-muted">
              <span className="font-semibold text-fg">{activeScenario.label}:</span>{' '}
              {activeScenario.description}
            </p>
          ) : null}
        </Card>

        {/* Active scenario alert preview */}
        {snapshot.alerts.length > 0 && snapshot.alerts[0] ? (
          <AlertBanner
            severity={snapshot.alerts[0].severity === 'critical' ? 'critical' : 'warning'}
            title={
              snapshot.sosEvents.length > 0
                ? 'Simulated SOS request awaiting acknowledgement'
                : snapshot.alerts[0].type.replaceAll('_', ' ')
            }
            description={snapshot.alerts[0].description}
            timestampLabel={`Raised ${formatDateTime(snapshot.alerts[0].raisedAt)}`}
            action={
              <Button
                variant={snapshot.alerts[0].severity === 'critical' ? 'critical' : 'secondary'}
              >
                Acknowledge (demo)
              </Button>
            }
          />
        ) : null}

        <Tabs
          ariaLabel="Component showcase categories"
          activeTabId={activeTab}
          onChange={setActiveTab}
          items={[
            {
              id: 'healthcare',
              label: 'Healthcare & Charts',
              icon: <HeartPulse aria-hidden="true" className="size-4" />,
              content: (
                <div className="space-y-6">
                  {isAnyQueryError ? (
                    <ErrorState
                      title="Mock service returned an error"
                      description={
                        mockConfig.scenarioId === 'internet_unavailable'
                          ? 'Internet connectivity is simulated as unavailable. Switch scenarios or retry.'
                          : 'A simulated 503 error occurred while fetching monitoring telemetry.'
                      }
                      onRetry={() => {
                        updateMockConfig({
                          scenarioId:
                            mockConfig.scenarioId === 'internet_unavailable'
                              ? 'connected_recording'
                              : mockConfig.scenarioId,
                          simulateServerError: false,
                        });
                      }}
                      retryLabel="Restore connection & retry"
                    />
                  ) : (
                    <>
                      {/* Vital sign cards */}
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <VitalSignCard
                          title="Latest heart rate"
                          subtitle="Wearable AD8232 ECG"
                          value={formattedHr.available ? formattedHr.value : null}
                          unit={formattedHr.unit}
                          availability={deviceQuery.data?.dataAvailability ?? 'unavailable'}
                          recordedAt={latestHeartRate?.recordedAt ?? null}
                          now={MOCK_REFERENCE_DATE}
                          loading={forceLoading || heartRateQuery.isLoading}
                          icon={<HeartPulse aria-hidden="true" className="size-5" />}
                          unavailableReason="No valid heart rate reading available in this scenario."
                        />

                        <VitalSignCard
                          title="Last blood pressure"
                          subtitle="External cuff · Manual entry"
                          value={formattedBp.available ? formattedBp.value : null}
                          unit={formattedBp.unit}
                          availability={latestBp ? 'available' : 'unavailable'}
                          recordedAt={latestBp?.measuredAt ?? null}
                          now={MOCK_REFERENCE_DATE}
                          loading={forceLoading || bpQuery.isLoading}
                          icon={<Activity aria-hidden="true" className="size-5" />}
                        />

                        <VitalSignCard
                          title="Stale reading example"
                          subtitle="Demonstrates outdated telemetry"
                          value="74"
                          unit="bpm"
                          availability="stale"
                          recordedAt="2026-12-28T07:15:00+05:30"
                          now={MOCK_REFERENCE_DATE}
                          loading={forceLoading}
                          icon={<HeartPulse aria-hidden="true" className="size-5" />}
                        />
                      </div>

                      {/* Device & Monitoring status */}
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <DeviceStatusCard
                          device={deviceQuery.data?.device ?? null}
                          electrodeStatus={deviceQuery.data?.electrodeStatus ?? null}
                          signalQuality={deviceQuery.data?.signalQuality ?? null}
                          lowBattery={deviceQuery.data?.lowBattery ?? false}
                          now={MOCK_REFERENCE_DATE}
                        />

                        <MonitoringStatus
                          connectionStatus={deviceQuery.data?.device?.connectionStatus ?? 'unknown'}
                          electrodeState={deviceQuery.data?.electrodeStatus?.state ?? 'unknown'}
                          signalQuality={deviceQuery.data?.signalQuality?.level ?? 'unknown'}
                          motionInterferenceDetected={
                            deviceQuery.data?.signalQuality?.motionInterferenceDetected ?? null
                          }
                          availability={deviceQuery.data?.dataAvailability ?? 'unavailable'}
                          lastUpdatedAt={deviceQuery.data?.device?.lastSeenAt ?? null}
                          now={MOCK_REFERENCE_DATE}
                        />
                      </div>

                      {/* Electrode states & BP reminder states */}
                      <Card>
                        <CardHeader>
                          <div>
                            <CardTitle>Electrode, signal, battery & connectivity badges</CardTitle>
                            <CardDescription>
                              All badges combine colour, icon, and explicit text. Electrode states
                              report contact only.
                            </CardDescription>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex flex-wrap gap-2">
                            <ElectrodeStatusIndicator state="connected" />
                            <ElectrodeStatusIndicator state="disconnected" />
                            <ElectrodeStatusIndicator state="unreliable" />
                            <ElectrodeStatusIndicator state="unknown" />
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <SignalQualityIndicator level="good" />
                            <SignalQualityIndicator level="acceptable" />
                            <SignalQualityIndicator level="poor" motionInterferenceDetected />
                            <SignalQualityIndicator level="unusable" />
                            <SignalQualityIndicator level="unknown" />
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <ConnectionIndicator status="connected" />
                            <ConnectionIndicator status="disconnected" />
                            <ConnectionIndicator status="unknown" />
                            <BatteryIndicator percent={82} />
                            <BatteryIndicator percent={14} isLow />
                            <BatteryIndicator percent={null} />
                          </div>
                        </CardContent>
                      </Card>

                      <div className="space-y-3">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                          <h2 className="text-lg font-semibold text-fg">
                            Blood pressure reminder states
                          </h2>
                          <div className="w-full sm:w-64">
                            <Select
                              aria-label="Blood pressure reminder state"
                              value={bpPreviewState}
                              onChange={(event) =>
                                setBpPreviewState(event.target.value as BloodPressureScheduleStatus)
                              }
                              options={BP_REMINDER_STATES}
                            />
                          </div>
                        </div>

                        <MeasurementReminder
                          status={bpPreviewState}
                          patientName="Sunil Jayasinghe"
                          lastReading={latestBp}
                          nextScheduledAt={
                            bpPreviewState === 'not_configured'
                              ? null
                              : bpPreviewState === 'overdue'
                                ? '2026-12-28T08:00:00+05:30'
                                : bpPreviewState === 'due'
                                  ? '2026-12-28T10:30:00+05:30'
                                  : '2026-12-28T20:00:00+05:30'
                          }
                          now={MOCK_REFERENCE_DATE}
                          onRecordClick={() => setSheetOpen(true)}
                        />
                      </div>

                      {/* Charts */}
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <HeartRateChart
                          readings={heartRateReadings}
                          loading={forceLoading || heartRateQuery.isLoading}
                        />
                        <BloodPressureChart
                          readings={bpReadings}
                          loading={forceLoading || bpQuery.isLoading}
                        />
                      </div>

                      <ActivityChart
                        readings={activityQuery.data ?? []}
                        loading={forceLoading || activityQuery.isLoading}
                      />
                    </>
                  )}
                </div>
              ),
            },
            {
              id: 'controls',
              label: 'Controls & Dialogs',
              icon: <SlidersHorizontal aria-hidden="true" className="size-4" />,
              content: (
                <div className="space-y-6">
                  {/* Buttons & Dialogs */}
                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle>Buttons & overlays</CardTitle>
                        <CardDescription>
                          Minimum 44px touch targets; critical red is reserved for SOS and urgent
                          confirmations.
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <Button variant="primary">Primary action</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="critical">SOS / Critical</Button>
                        <Button variant="primary" size="lg">
                          Large patient button
                        </Button>
                        <Button variant="primary" loading>
                          Saving
                        </Button>
                        <Button variant="secondary" disabled>
                          Disabled
                        </Button>
                        <IconButton
                          aria-label="Notifications preview"
                          variant="secondary"
                          icon={<Bell aria-hidden="true" className="size-5" />}
                        />
                      </div>

                      <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                        <Button variant="secondary" onClick={() => setDialogOpen(true)}>
                          Open confirmation dialog
                        </Button>
                        <Button variant="secondary" onClick={() => setSheetOpen(true)}>
                          Open slide-over sheet
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Form controls */}
                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle>Accessible form controls</CardTitle>
                        <CardDescription>
                          Clear labels, high-contrast input borders, hints, and inline validation.
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <FormField
                        label="Systolic pressure (mmHg)"
                        required
                        hint="Clear the field to preview error messaging."
                        error={systolicError}
                      >
                        {(fieldProps) => (
                          <Input
                            {...fieldProps}
                            inputMode="numeric"
                            value={sampleSystolic}
                            onChange={(event) => setSampleSystolic(event.target.value)}
                          />
                        )}
                      </FormField>

                      <FormField label="Measurement arm" hint="Optional context for manual entry.">
                        {(fieldProps) => (
                          <Select
                            {...fieldProps}
                            defaultValue="left"
                            options={[
                              { value: 'left', label: 'Left arm (seated)' },
                              { value: 'right', label: 'Right arm (seated)' },
                            ]}
                          />
                        )}
                      </FormField>

                      <FormField label="Optional notes" className="md:col-span-2">
                        {(fieldProps) => (
                          <Textarea
                            {...fieldProps}
                            placeholder="e.g. Taken after 5 minutes of quiet rest."
                            value={sampleNotes}
                            onChange={(event) => setSampleNotes(event.target.value)}
                          />
                        )}
                      </FormField>

                      <div className="md:col-span-2">
                        <Checkbox
                          label="Measured using an external blood pressure monitor"
                          description="Manual entries are stored with recorder identity and timestamp."
                          checked={sampleConsent}
                          onChange={(event) => setSampleConsent(event.target.checked)}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Table and responsive card list */}
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <h2 className="text-lg font-semibold text-fg">
                        Wearable devices (DataTable & ResponsiveCardList)
                      </h2>
                      <SearchInput
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="Filter by serial number..."
                        ariaLabel="Filter wearable devices"
                        className="w-full sm:w-72"
                      />
                    </div>

                    <DataTable
                      caption="Synthetic wearable devices"
                      columns={deviceColumns}
                      rows={filteredDevices}
                      getRowKey={(row) => row.id}
                      loading={forceLoading}
                      emptyState={
                        <EmptyState
                          title="No matching wearables"
                          description="Adjust the serial number search to view synthetic devices."
                        />
                      }
                    />

                    <ResponsiveCardList
                      ariaLabel="Wearable cards"
                      items={filteredDevices}
                      getItemKey={(item) => item.id}
                      loading={forceLoading}
                      columns={2}
                      renderCard={(device) => (
                        <Card className="space-y-3 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-fg">{device.serialNumber}</span>
                            <ConnectionIndicator status={device.connectionStatus} />
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <BatteryIndicator percent={device.batteryLevelPercent} />
                            <StatusBadge tone="neutral">{device.registrationStatus}</StatusBadge>
                          </div>
                        </Card>
                      )}
                    />
                  </div>
                </div>
              ),
            },
            {
              id: 'tokens',
              label: 'Tokens & System States',
              icon: <Bell aria-hidden="true" className="size-4" />,
              content: (
                <div className="space-y-6">
                  {/* Palette & Typography */}
                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle>Colour tokens</CardTitle>
                        <CardDescription>
                          Centralised in src/styles/theme.css and consumed through Tailwind
                          utilities.
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {THEME_SWATCHES.map((swatch) => (
                        <div
                          key={swatch.token}
                          className="rounded-control border border-border bg-surface-subtle p-3"
                        >
                          <div
                            className={`h-10 w-full rounded-md border border-border ${swatch.swatchClass}`}
                          />
                          <p className="mt-2 text-sm font-semibold text-fg">{swatch.name}</p>
                          <p className="text-xs text-fg-muted">{swatch.hex}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Notification banners & items */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Notification banners & history items</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {showDismissibleNotice ? (
                        <NotificationBanner
                          severity="success"
                          title="Electrode contact restored"
                          message="Wearable PC-2026-001 resumed reliable single-lead ECG contact."
                          onDismiss={() => setShowDismissibleNotice(false)}
                        />
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setShowDismissibleNotice(true)}
                        >
                          Restore dismissed banner
                        </Button>
                      )}
                      <NotificationBanner
                        severity="info"
                        title="Local microSD backup active"
                        message="Recordings are buffered locally whenever smartphone connectivity drops."
                      />
                      <div className="space-y-2.5 pt-2">
                        {snapshot.notifications.map((notification) => (
                          <NotificationItem
                            key={notification.id}
                            notification={notification}
                            now={MOCK_REFERENCE_DATE}
                          />
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* States */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <LoadingState label="Fetching recent ECG metadata..." />
                    <Card className="space-y-3">
                      <CardTitle>Skeleton & unavailable states</CardTitle>
                      <Skeleton className="h-5 w-1/2" />
                      <Skeleton className="h-4 w-3/4" />
                      <UnavailableValue
                        label="Heart rate unavailable"
                        reason="Missing telemetry is never rendered as zero."
                      />
                      <StaleDataNotice
                        lastUpdatedAt="2026-12-28T07:10:00+05:30"
                        now={MOCK_REFERENCE_DATE}
                      />
                    </Card>
                    <EmptyState
                      title="No ECG recordings for this filter"
                      description="Clear active filters or wait for the next scheduled sync."
                    />
                    <ErrorState
                      title="Could not synchronise monitoring data"
                      description="The server did not respond in time. Try again shortly."
                      onRetry={() => undefined}
                    />
                  </div>

                  <OfflineBanner className="rounded-control border" />
                </div>
              ),
            },
          ]}
        />
      </main>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Confirm action"
        description="Press Escape, click outside, or use the close button to dismiss this modal."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setDialogOpen(false)}>
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-fg-muted">
          Dialogs keep focus trapped inside the panel and automatically return focus to the
          triggering button when closed.
        </p>
      </Dialog>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Record manual blood pressure (preview)"
        description="Drawer preview for future Phase 4 manual entry workflows."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => setSheetOpen(false)}>
              Done
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <NotificationBanner
            severity="info"
            title="Preview only"
            message="Full blood pressure validation and persistence will be implemented in Phase 4."
          />
          <FormField label="Systolic (mmHg)">
            {(fieldProps) => <Input {...fieldProps} defaultValue="124" inputMode="numeric" />}
          </FormField>
          <FormField label="Diastolic (mmHg)">
            {(fieldProps) => <Input {...fieldProps} defaultValue="78" inputMode="numeric" />}
          </FormField>
        </div>
      </Sheet>
    </div>
  );
}
