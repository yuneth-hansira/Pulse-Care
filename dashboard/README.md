# Pulse Care — Dashboard (Frontend)

**Pulse Care — Smart Post-Discharge Cardiac Monitoring System** is a third-year, six-credit
Computer Engineering project at the University of Peradeniya, Sri Lanka.

This repository contains the **frontend web dashboard**: a single, mobile-responsive React
application with four role-based dashboards — **Patient**, **Doctor**, **Caregiver** and
**Administrator**. It currently runs on **synthetic mock data only**; a FastAPI backend will be
integrated later.

> [!IMPORTANT]
> This is a research prototype. It is **not** a medical device, does not provide clinical
> advice, and must never be used with real patient data in its current state.

## System context

The wider system consists of a wearable monitoring jacket (ESP32, AD8232 single-lead ECG,
MPU6050 motion sensor, microSD storage, physical SOS button, buzzer/vibration alerts), a
smartphone gateway, a cloud backend and these dashboards. Blood pressure is measured with an
external monitor and entered manually. The wearable's local alerts work independently of this
web application.

## Current status — Phase 1 (project foundation)

| Area                                                                         | Status                                                       |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Vite + React + TypeScript (strict) project                                   | ✅                                                           |
| Tailwind CSS v4 with centralised design tokens                               | ✅                                                           |
| ESLint (type-aware) + Prettier                                               | ✅                                                           |
| React Router routes: `/login`, `/patient`, `/doctor`, `/caregiver`, `/admin` | ✅                                                           |
| Development-only role selector and navigation guard                          | ✅                                                           |
| Responsive dashboard shell (sidebar / collapsible rail / bottom navigation)  | ✅                                                           |
| Initial TypeScript domain models                                             | ✅                                                           |
| Vitest + React Testing Library with route smoke tests                        | ✅                                                           |
| Dashboard features (charts, warnings, forms, mock services)                  | ⏳ Later phases — see [roadmap](docs/development-roadmap.md) |

## Technology stack

| Purpose                 | Library                                              | Version     |
| ----------------------- | ---------------------------------------------------- | ----------- |
| UI framework            | React                                                | 19.3        |
| Language                | TypeScript (strict)                                  | 6.0         |
| Build tool / dev server | Vite                                                 | 8.4         |
| Styling                 | Tailwind CSS (`@tailwindcss/vite`)                   | 4.3         |
| Routing                 | React Router (data/declarative mode)                 | 8.5         |
| Server state / caching  | TanStack Query                                       | 5           |
| Forms + validation      | React Hook Form + Zod + `@hookform/resolvers`        | 7 / 4 / 7   |
| Icons                   | Lucide React                                         | 1.x         |
| Charts                  | Recharts                                             | 3           |
| Font                    | Inter (self-hosted via `@fontsource-variable/inter`) | 6           |
| Unit / component tests  | Vitest + React Testing Library + jsdom               | 5 / 16 / 29 |
| Linting / formatting    | ESLint 10 + typescript-eslint + Prettier 3           | —           |

See [docs/architecture.md](docs/architecture.md#dependency-decisions) for why specific versions
were chosen (e.g. TypeScript 6.0 instead of 7.x).

## Getting started

### Prerequisites

- **Node.js** `^22.22.0` or `>=24.0.0` (developed with Node 24.13)
- **npm** 10 or later
- Git

### Install and run

```bash
# 1. Install dependencies (exact versions from package-lock.json)
npm ci            # or: npm install

# 2. (Optional) create local environment overrides
cp .env.example .env.local        # PowerShell: Copy-Item .env.example .env.local

# 3. Start the development server
npm run dev
```

Open <http://localhost:5173>. On the login page choose a role (Patient, Doctor, Caregiver or
Administrator) to open that dashboard. Use **Sign out** in the header to switch roles. Each
browser tab keeps its own development session, so you can open different roles side by side.

### Available scripts

| Command                                   | Description                                                    |
| ----------------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                             | Start the Vite development server with hot reload              |
| `npm run build`                           | Type-check (`tsc -b`) and create a production build in `dist/` |
| `npm run preview`                         | Serve the production build locally                             |
| `npm run typecheck`                       | Run the TypeScript compiler without emitting files             |
| `npm run lint` / `npm run lint:fix`       | Run ESLint (optionally auto-fix)                               |
| `npm run format` / `npm run format:check` | Format / check formatting with Prettier                        |
| `npm test`                                | Run all tests once                                             |
| `npm run test:watch`                      | Run tests in watch mode                                        |
| `npm run check`                           | Typecheck + lint + format check + tests (run before pushing)   |

## Environment variables

Defined in [.env.example](.env.example). Only `VITE_`-prefixed variables reach the browser, and
**everything in the frontend bundle is public** — never put secrets, passwords or tokens there.

| Variable                        | Default                        | Meaning                                                                            |
| ------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`             | `http://localhost:8000/api/v1` | Future FastAPI base URL                                                            |
| `VITE_USE_MOCK_API`             | `true`                         | Use synthetic mock services                                                        |
| `VITE_ENABLE_DEV_ROLE_SWITCHER` | `false`                        | Enable the role selector in preview/production builds (always on in `npm run dev`) |

## Project structure (summary)

```text
src/
├── app/            Application shell: App, providers, route table, error pages
├── components/     Shared, feature-agnostic UI (ui/, common/, charts/, navigation/)
├── config/         Typed environment configuration
├── constants/      Routes, role definitions, navigation items
├── features/       Feature modules (auth, patient, doctor, caregiver, admin, ...)
├── hooks/          Shared custom hooks
├── layouts/        Page layouts (AuthLayout, DashboardLayout)
├── mocks/          Synthetic data (kept out of UI components)
├── services/       API client, auth/session services
├── styles/         Global CSS and design tokens
├── tests/          Test setup, helpers and route smoke tests
├── types/          Domain models
└── utils/          Small pure helpers
```

Full responsibilities and conventions: [docs/architecture.md](docs/architecture.md).

## Documentation

- [Requirements](docs/requirements.md) — role requirements, safety constraints, assumptions
- [Architecture](docs/architecture.md) — folder responsibilities, data flow, conventions
- [Design system](docs/design-system.md) — colour tokens, typography, accessibility
- [Development roadmap](docs/development-roadmap.md) — phases and open decisions

## Development conventions (short version)

- **Components**: `PascalCase.tsx`, one exported component per file, named exports.
- **Hooks**: `useSomething.ts`; **utilities/services**: `camelCase.ts`.
- **Imports**: use the `@/` alias for anything outside the current feature folder.
- **Types**: domain models live in `src/types`; use `import type`.
- **Data**: components never import from `src/mocks` directly once services exist — go through
  hooks/services so mocks can be swapped for the real API.
- **Styling**: Tailwind utilities with design-token colours (`bg-primary`, `text-fg-muted`);
  no hard-coded hex values in components.
- **Testing**: co-locate unit tests as `*.test.ts(x)` next to the code; app-level tests in
  `src/tests`.
- Run `npm run check` before opening a pull request.

## Safety and privacy principles

- Synthetic data only; no real patient data, credentials or access tokens in the repository.
- Missing readings are shown as unavailable — never as normal/healthy values.
- Simulated SOS events are labelled as simulated and never claimed as delivered to clinicians.
- Frontend route guards are a UX convenience; **real authorisation is enforced by the backend**.
- The UI does not invent diagnostic rules, medical thresholds or measurement intervals.
