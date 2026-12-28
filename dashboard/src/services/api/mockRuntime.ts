import { ApiError } from '@/services/api/httpClient';
import { getScenarioDataset, type ScenarioDataset } from '@/mocks/dataset';
import { getMockConfig } from '@/mocks/scenarios';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Runs a mock service handler with configurable latency and controllable
 * offline / server error simulation.
 */
export async function executeMockRequest<T>(handler: (dataset: ScenarioDataset) => T): Promise<T> {
  const config = getMockConfig();

  if (config.latencyMs > 0) {
    await sleep(config.latencyMs);
  }

  if (config.scenarioId === 'internet_unavailable') {
    throw new ApiError('Unable to reach server while internet connectivity is unavailable.', 0, {
      code: 'NETWORK_UNAVAILABLE',
    });
  }

  if (config.simulateServerError) {
    throw new ApiError('Simulated backend service error (503).', 503, {
      code: 'SIMULATED_SERVER_ERROR',
    });
  }

  const dataset = getScenarioDataset(config.scenarioId);
  return handler(dataset);
}
