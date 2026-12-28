import { useSyncExternalStore } from 'react';
import { getMockConfig, type MockRuntimeConfig, subscribeMockConfig } from '@/mocks/scenarios';

/** Subscribes a React component to changes in the development mock scenario/config. */
export function useMockConfig(): MockRuntimeConfig {
  return useSyncExternalStore(subscribeMockConfig, getMockConfig, getMockConfig);
}
