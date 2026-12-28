export type MockScenarioId =
  | 'connected_recording'
  | 'electrode_disconnected'
  | 'poor_signal_quality'
  | 'motion_interference'
  | 'low_battery'
  | 'device_disconnected'
  | 'internet_unavailable'
  | 'missing_readings'
  | 'overdue_bp'
  | 'pending_sos';

export interface MockScenarioDefinition {
  id: MockScenarioId;
  label: string;
  description: string;
}

export const MOCK_SCENARIOS: readonly MockScenarioDefinition[] = [
  {
    id: 'connected_recording',
    label: 'Connected and recording',
    description:
      'Wearable online with good electrode contact, recent readings, and upcoming BP schedule.',
  },
  {
    id: 'electrode_disconnected',
    label: 'Electrode disconnected',
    description:
      'AD8232 lead-off event raised; electrode contact lost and latest heart rate unavailable.',
  },
  {
    id: 'poor_signal_quality',
    label: 'Poor signal quality',
    description: 'Wearable connected with degraded ECG signal quality reported by device.',
  },
  {
    id: 'motion_interference',
    label: 'Motion interference',
    description: 'MPU6050 movement-related ECG interference flagged while recording.',
  },
  {
    id: 'low_battery',
    label: 'Low battery',
    description: 'Wearable battery at 14% with an active low-battery warning.',
  },
  {
    id: 'device_disconnected',
    label: 'Device disconnected',
    description: 'Wearable disconnected from smartphone gateway; displayed telemetry is stale.',
  },
  {
    id: 'internet_unavailable',
    label: 'Internet unavailable',
    description: 'Simulates offline/network failure in mock API requests.',
  },
  {
    id: 'missing_readings',
    label: 'Missing readings',
    description: 'Gaps in heart rate and activity time series with unavailable latest reading.',
  },
  {
    id: 'overdue_bp',
    label: 'Overdue BP measurement',
    description: 'Clinician-scheduled manual blood pressure reading is past its due window.',
  },
  {
    id: 'pending_sos',
    label: 'Pending SOS request',
    description:
      'Active simulated SOS event awaiting acknowledgement (explicitly labelled simulated).',
  },
] as const;

export interface MockRuntimeConfig {
  scenarioId: MockScenarioId;
  /** Artificial response delay in milliseconds (0 in automated tests). */
  latencyMs: number;
  /** When true, mock services reject with a simulated server error. */
  simulateServerError: boolean;
}

type Listener = () => void;

const DEFAULT_CONFIG: MockRuntimeConfig = {
  scenarioId: 'connected_recording',
  latencyMs: 120,
  simulateServerError: false,
};

let currentConfig: MockRuntimeConfig = { ...DEFAULT_CONFIG };
const listeners = new Set<Listener>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function getMockConfig(): MockRuntimeConfig {
  return currentConfig;
}

export function updateMockConfig(patch: Partial<MockRuntimeConfig>): MockRuntimeConfig {
  currentConfig = { ...currentConfig, ...patch };
  emit();
  return currentConfig;
}

export function resetMockConfig(): MockRuntimeConfig {
  currentConfig = { ...DEFAULT_CONFIG };
  emit();
  return currentConfig;
}

export function subscribeMockConfig(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
