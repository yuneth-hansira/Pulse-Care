/**
 * Types for Vite environment variables (see `.env.example`).
 * All values arrive as strings; parse them in `src/config/env.ts`.
 */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_USE_MOCK_API?: string;
  readonly VITE_ENABLE_DEV_ROLE_SWITCHER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
