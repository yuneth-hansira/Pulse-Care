# Architecture — Pulse Care Dashboard

## 1. Overview

The dashboard is a client-side single-page application (SPA) built with React, TypeScript and
Vite. It follows a **feature-based modular architecture**: code that belongs to one feature
(e.g. the caregiver dashboard) lives together, and only genuinely shared code lives in shared
folders.

```mermaid
flowchart TD
    main["main.tsx"] --> App["app/App.tsx"]
    App --> Providers["app/providers.tsx<br/>QueryClient + Session"]
    Providers --> Router["app/router.tsx<br/>route table"]
    Router --> Guard["RequireRole (UX guard)"]
    Guard --> Layout["layouts/DashboardLayout"]
    Layout --> Pages["features/*/pages"]
    Pages --> Hooks["feature hooks (TanStack Query)"]
    Hooks --> Services["services/* (API or mock)"]
    Services --> Mocks["mocks/* (Phase 1-3)"]
    Services --> API["FastAPI backend (later)"]
```

## 2. Folder responsibilities

```text
pulse-care-dashboard/
├── public/                 Static files copied as-is (favicon in icons/, images/)
├── docs/                   Project documentation
├── src/
│   ├── app/                Application shell
│   │   ├── App.tsx         Creates the browser router and renders providers
│   │   ├── providers.tsx   Global providers (TanStack Query, session)
│   │   ├── queryClient.ts  QueryClient factory and defaults
│   │   ├── router.tsx      Route table (plain data, reused by tests)
│   │   └── errors/         404 and route error pages
│   ├── assets/             Images/fonts imported from code (bundled by Vite)
│   ├── components/         Shared reusable components
│   │   ├── ui/             Primitive building blocks (Button, Card, inputs, Dialog, Sheet, Tabs, DataTable...)
│   │   ├── common/         Composite shared pieces (PageHeader, banners, OfflineBanner, UnavailableValue, states)
│   │   ├── healthcare/     Clinical/device presentation (VitalSignCard, DeviceStatusCard, ElectrodeStatusIndicator, MeasurementReminder...)
│   │   ├── charts/         Responsive Recharts wrappers (HeartRateChart, BloodPressureChart, ActivityChart)
│   │   └── navigation/     Sidebar, TopHeader, BottomNav
│   ├── config/             Typed environment variables (env.ts)
│   ├── constants/          Routes, role definitions, navigation items
│   ├── features/           Feature modules
│   │   ├── auth/           Session context, guards, login page
│   │   ├── dev/            Development-only `/dev/ui` showcase (excluded from production bundles)
│   │   ├── patient/        Patient dashboard (pages/, components/)
│   │   ├── doctor/         Doctor dashboard
│   │   ├── caregiver/      Caregiver dashboard
│   │   ├── admin/          Administrator dashboard
│   │   ├── notifications/  Notification centre/history (shared by roles)
│   │   ├── monitoring/     Heart rate, ECG, signal quality, device status widgets
│   │   └── blood-pressure/ BP readings, schedules, recording form
│   ├── hooks/              Shared custom hooks (`useOnlineStatus`, `useNow`)
│   ├── layouts/            AuthLayout, DashboardLayout
│   ├── mocks/              Deterministic `Asia/Colombo` dataset (`dataset.ts`), users, and 10 demo scenarios (`scenarios.ts`)
│   ├── services/
│   │   ├── api/            FastAPI HTTP client (`httpClient.ts`), mock runtime, role permission filters & async resource services
│   │   ├── auth/           Development session handling (ignored when role switching is disabled)
│   │   └── queries/        TanStack Query key factory and hooks (`usePulseCareQueries.ts`, `useMockConfig.ts`)
│   ├── styles/             index.css (global) + theme.css (design tokens)
│   ├── tests/              Test setup, render helpers, app-level smoke tests
│   ├── types/              Domain models shared across features
│   ├── utils/              Small pure helpers (no React)
│   └── main.tsx            Entry point
```

### Inside a feature

A feature grows only the sub-folders it needs:

```text
features/caregiver/
├── pages/          Route-level components (one per route)
├── components/     Components used only by this feature
├── hooks/          Feature hooks, e.g. useAuthorizedPatients (TanStack Query)
└── api/            Feature service functions + Zod response schemas (when needed)
```

**Rule of thumb:** start code inside the feature; move it to `components/`, `hooks/` or
`utils/` only when a second feature needs it.

## 3. Changes from the suggested structure (with justification)

| Change                                                                             | Justification                                                                                                                       |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Added `src/config/`                                                                | One typed place for `import.meta.env`; avoids string parsing scattered across components.                                           |
| `src/app/errors/`                                                                  | 404/error pages are part of the app shell, not of any feature.                                                                      |
| `src/app/queryClient.ts`                                                           | Lets tests create isolated clients; keeps `providers.tsx` exporting only a component (needed for React Fast Refresh).               |
| Tests co-located (`*.test.ts(x)`) + `src/tests/` for setup/helpers/app-level tests | Unit tests next to the code are easier to find and maintain; route smoke tests span many features so they live centrally.           |
| `src/components/healthcare/`                                                       | Keeps healthcare-specific presentation widgets separate from generic `ui/` primitives while reusable across all dashboards.         |
| `src/services/queries/`                                                            | Centralises TanStack Query keys and hooks alongside the services they wrap, keeping UI components decoupled from mock sources.      |
| `src/features/dev/` (`/dev/ui`)                                                    | Lazy-loaded and gated by `import.meta.env.DEV` so Vite tree-shakes the internal component showcase completely out of `dist/`.       |
| Planned `src/services/realtime/` (Phase 3)                                         | The device warning requirement needs an event-source interface that a mock emitter and later a WebSocket/SSE client both implement. |
| No `tailwind.config.js`                                                            | Tailwind v4 is configured in CSS (`@theme` in `src/styles/theme.css`).                                                              |
| `.gitkeep` in empty folders                                                        | Git does not track empty folders; these keep the agreed structure visible to the team.                                              |

## 4. Key decisions

### 4.1 Routing

- React Router 8 in **data mode** (`createBrowserRouter` + `RouterProvider`).
- The route table in `app/router.tsx` is plain data so tests can use `createMemoryRouter` with
  exactly the same routes.
- Each role has a top-level path (`/patient`, `/doctor`, `/caregiver`, `/admin`) with nested
  children for future pages (e.g. `/caregiver/blood-pressure`).
- `/` redirects to the signed-in user's dashboard or `/login`; unknown paths show a 404 page.
- Path strings are defined once in `constants/routes.ts`.

### 4.2 Authentication and route protection (Phase 1–2)

- **No real authentication.** A development-only role selector on `/login` creates a synthetic
  `Session` from `mocks/users.ts`.
- The session is stored in `sessionStorage` (per tab) and **validated with Zod** when read,
  because storage can be edited by users.
- When `devRoleSwitcherEnabled` is `false` (default in production builds unless
  `VITE_ENABLE_DEV_ROLE_SWITCHER=true`), stored development sessions are ignored,
  `signInAsRole()` returns `null`, and protected dashboard routes redirect to `/login`.
- `RequireRole` redirects unauthenticated users to `/login` and users of other roles to their
  own dashboard.

> **Security note:** frontend guards only control navigation. Anyone can modify browser code
> or storage. The FastAPI backend must authorise **every** request (role, patient–caregiver
> and patient–doctor associations).

### 4.3 Data access, mock scenarios, and FastAPI readiness

Implemented in Phase 2:

1. **Deterministic mock dataset** (`src/mocks/dataset.ts`) anchored to `Asia/Colombo`
   (`2026-12-28T10:30:00+05:30`) with consistent patient/doctor/caregiver/device identifiers.
2. **10 demonstration scenarios** (`src/mocks/scenarios.ts`): `connected_recording`,
   `electrode_disconnected`, `poor_signal_quality`, `motion_interference`, `low_battery`,
   `device_disconnected`, `internet_unavailable`, `missing_readings`, `overdue_bp`, and
   `pending_sos`, plus configurable latency and simulated `503` server errors.
3. **Permission-aware service layer** (`src/services/api/`): when `env.useMockApi` is true,
   async services run through `executeMockRequest` and enforce simulated backend permissions
   (`permissions.ts`): patients see only their own records, caregivers see only authorised
   patients (no raw ECG strips), doctors see only assigned patients, and administrators are
   blocked (`403`) from physiological readings and receive non-clinical directory summaries.
   When `env.useMockApi` is false, the same service functions call `apiRequest()`.
4. **TanStack Query hooks** (`src/services/queries/usePulseCareQueries.ts`) isolate caches by
   role, user ID, and active scenario, providing loading, error, and refetch handling without
   coupling dashboard pages to mock files.

### 4.4 Real-time device events (planned, Phase 3)

```mermaid
sequenceDiagram
    participant Src as DeviceEventSource (mock now, WebSocket/SSE later)
    participant Store as Warning store (per patient)
    participant UI as Patient warning banner + history
    Src->>Store: issue_raised (device, electrode_disconnected)
    Store->>Store: de-duplicate by (deviceId, issue)
    Store->>UI: show prominent warning (stays until resolved)
    Src->>Store: issue_resolved (device, electrode_disconnected)
    Store->>UI: show "Electrode contact restored", move to history
```

### 4.5 State management

- **Server/mock data** → TanStack Query (caching, refetch, stale detection).
- **Session** → React context (`features/auth`).
- **Local UI state** → `useState` in components.
- **Forms** → React Hook Form + Zod schemas.
- No global state library (Redux, Zustand) is needed at this stage.

### 4.6 Styling

Tailwind CSS v4 utilities generated from design tokens in `src/styles/theme.css`. See
[design-system.md](design-system.md).

## 5. Dependency decisions

| Decision                                 | Reason                                                                                                                                                         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **TypeScript 6.0** instead of 7.x        | `typescript-eslint` 8.77 supports TypeScript `<6.1`. Using 6.0 keeps type-aware linting working. Upgrade when typescript-eslint supports TS 7.                 |
| **jsdom 29** instead of 31               | jsdom 30+ requires Node `^24.15`; the development machine runs Node 24.13. jsdom 29 supports Node ≥ 24.0 and works with Vitest 5.                              |
| **ESLint instead of oxlint**             | The official Vite template now ships oxlint; the project specification requires ESLint, which also offers type-aware React/TS rules.                           |
| **eslint-plugin-jsx-a11y not installed** | Version 6.10 does not support ESLint 10. Accessibility is covered by Testing Library role queries and manual checks; revisit when a compatible release exists. |
| `@fontsource-variable/inter`             | Self-hosted font: works offline, no third-party requests (privacy).                                                                                            |
| `vite` `resolve.tsconfigPaths`           | Vite 8 reads the `@/*` alias from `tsconfig.app.json`, so it is defined once.                                                                                  |
| No UI component library                  | Keeps the design custom and lightweight; primitives live in `components/ui`.                                                                                   |
| No TanStack Query Devtools / MSW yet     | Not needed for Phase 1; may be added when mock services are built.                                                                                             |

## 6. Conventions

| Item           | Convention                                            | Example                     |
| -------------- | ----------------------------------------------------- | --------------------------- |
| Components     | `PascalCase.tsx`, named export                        | `DashboardLayout.tsx`       |
| Pages          | `<Name>Page.tsx` in `features/<feature>/pages`        | `CaregiverOverviewPage.tsx` |
| Hooks          | `useCamelCase.ts`                                     | `useSession.ts`             |
| Services/utils | `camelCase.ts`                                        | `devSession.ts`, `cn.ts`    |
| Types          | `PascalCase` interfaces/types in `src/types`          | `BloodPressureReading`      |
| Constants      | `UPPER_SNAKE_CASE`                                    | `ROLE_DEFINITIONS`          |
| Tests          | `<file>.test.ts(x)`                                   | `devSession.test.ts`        |
| Folders        | `kebab-case`                                          | `blood-pressure/`           |
| Imports        | `@/…` alias across folders; relative within a feature | `@/types`                   |

TypeScript is configured with `strict`, `noUncheckedIndexedAccess` (array/record lookups may be
`undefined` — important so missing readings are handled explicitly), `verbatimModuleSyntax` and
`erasableSyntaxOnly`.

## 7. Testing strategy

| Level                                  | Tooling                                                            | Location                          |
| -------------------------------------- | ------------------------------------------------------------------ | --------------------------------- |
| Unit (utils, services, schedule logic) | Vitest                                                             | co-located `*.test.ts`            |
| Component                              | React Testing Library + user-event                                 | co-located `*.test.tsx`           |
| Route smoke tests                      | RTL + `createMemoryRouter`                                         | `src/tests/routes.smoke.test.tsx` |
| Responsive/visual checks               | Manual at 360/390/768/1024/1440 px (Playwright may be added later) | —                                 |

Prefer accessible queries (`getByRole`, `getByLabelText`) — they double as basic
accessibility checks.
