/**
 * Typed access to environment variables.
 * Import from here instead of reading `import.meta.env` throughout the code base.
 */
function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback;
  return value.trim().toLowerCase() === 'true';
}

export const env = {
  /** Base URL of the future FastAPI backend. */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
  /** Use synthetic mock services instead of the real backend. Defaults to `true` in Phase 1. */
  useMockApi: parseBoolean(import.meta.env.VITE_USE_MOCK_API, true),
  /** Development role selector: always on in dev mode, opt-in for preview builds. */
  enableDevRoleSwitcher:
    import.meta.env.DEV || parseBoolean(import.meta.env.VITE_ENABLE_DEV_ROLE_SWITCHER, false),
  isDevelopment: import.meta.env.DEV,
} as const;
