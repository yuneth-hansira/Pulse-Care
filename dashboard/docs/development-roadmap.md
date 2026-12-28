# Development Roadmap — Pulse Care Dashboard

Incremental plan for the frontend. Each phase ends with `npm run check` passing and a review.
Phases may be re-ordered after supervisor/team feedback.

```mermaid
flowchart LR
    P1["Phase 1<br/>Foundation"] --> P2["Phase 2<br/>Shared UI + mock services"]
    P2 --> P3["Phase 3<br/>Patient dashboard + warnings"]
    P3 --> P4["Phase 4<br/>Caregiver + blood pressure"]
    P4 --> P5["Phase 5<br/>Doctor dashboard"]
    P5 --> P6["Phase 6<br/>Administrator dashboard"]
    P6 --> P7["Phase 7<br/>Backend integration"]
    P7 --> P8["Phase 8<br/>Hardening + evaluation"]
```

## Phase 1 — Project foundation ✅

- Vite + React + strict TypeScript, `@/` alias
- Tailwind CSS v4 with design tokens; Inter font
- ESLint (type-aware) + Prettier
- Routes `/login`, `/patient`, `/doctor`, `/caregiver`, `/admin`, 404 and error page
- Development role selector, session context, `RequireRole` guard
- Responsive `DashboardLayout` (sidebar / icon rail / bottom navigation) and `AuthLayout`
- Initial domain models
- Vitest + RTL setup, route smoke tests
- Documentation, `.gitignore`, `.env.example`

## Phase 2 — Shared UI kit and mock data layer ✅ (current)

- Dev session restriction fix: ignore stored dev sessions and block dev sign-in when disabled
- Layout refinements (including live `OfflineBanner` integration and polished login selector)
- Core UI primitives (`Button`, `IconButton`, `Card`, `Input`, `Textarea`, `Select`, `Checkbox`,
  `FormField`, `SearchInput`, `StatusBadge`, `Tabs`, `Dialog`, `Sheet`, `Skeleton`, `DataTable`,
  `ResponsiveCardList`)
- Feedback & data states (`NotificationBanner`, `AlertBanner`, `LoadingState`, `EmptyState`,
  `ErrorState`, `OfflineBanner`, `StaleDataNotice`, `UnavailableValue`)
- Healthcare presentation components (`VitalSignCard`, `DeviceStatusCard`, `BatteryIndicator`,
  `ConnectionIndicator`, `SignalQualityIndicator`, `ElectrodeStatusIndicator`,
  `MeasurementReminder`, `MonitoringStatus`, `NotificationItem`)
- Date/time (`Asia/Colombo` timezone-aware), relative time, duration, and safe unit formatters;
  `useOnlineStatus` and controllable `useNow`
- Deterministic Sri Lankan synthetic dataset, 10 configurable demo scenarios, role-filtered
  async mock services with latency/error controls, and TanStack Query hooks
- Responsive Recharts trend charts (`HeartRateChart`, `BloodPressureChart`, `ActivityChart`)
  preserving missing-data gaps (`connectNulls={false}`)
- Development-only `/dev/ui` component showcase (tree-shaken out of production builds)
- Expanded unit, component, accessibility, service permission, and regression tests

## Phase 3 — Patient dashboard and device warning system

- Health overview: latest heart rate, signal quality, electrode status, battery, connectivity
- `DeviceEventSource` interface (`src/services/realtime/`) + mock emitter (scenario controls in
  development)
- Warning store: de-duplication by `(deviceId, issue)`, persistent unresolved warnings,
  recovery confirmations, notification history
- Prominent, accessible warning banner (`role="alert"`) distinguishing all six conditions
- SOS request flow with confirmation, honest delivery-status display and "simulated" labelling
- Heart rate / ECG recording / BP history views; activity information
- Caregiver authorisation; profile & settings

## Phase 4 — Caregiver dashboard and blood pressure

- Authorised patient selector (only associated patients)
- BP summary: last systolic/diastolic, measured time, next scheduled time, countdown
- Schedule status logic (`not_configured`, `upcoming`, `due`, `overdue`, `completed`) driven by
  clinician-defined rules — fully unit tested, time-zone aware
- Record Measurement form (React Hook Form + Zod), `manual_entry` source, recorder identity
- Measurement history; notifications, SOS notifications, alert acknowledgement

## Phase 5 — Doctor dashboard

- Patient list with search/filter/sort; patient detail page
- Heart rate trends, ECG waveform and event strip viewer, BP history
- Signal quality, motion artefacts, recording coverage/missing data, adherence
- BP schedule configuration UI; alert and SOS management; clinical notes

## Phase 6 — Administrator dashboard

- Users, roles, activation/deactivation; device registration and assignment
- Patient–doctor and patient–caregiver associations
- Connectivity and synchronisation failure monitoring; audit logs; system configuration
- Verify administrators see minimal clinical information

## Phase 7 — FastAPI integration

- Real authentication (per decision U-1), token/cookie handling, session expiry
- Replace mock services with `apiRequest` + Zod response validation
- Real-time channel for device events and SOS (per decision U-2), reconnection and offline
  handling
- Environment-specific configuration and CORS coordination

## Phase 8 — Hardening and evaluation

- Accessibility audit (keyboard, screen reader, contrast) against WCAG 2.2 AA
- Responsive verification at 360/390/768/1024/1440 px; optional Playwright end-to-end tests
- Performance budget and bundle analysis
- Usability testing with representative (elderly) users; documentation for the final report

## Open decisions

Tracked in [requirements.md § 9](requirements.md#9-unresolved-decisions). Items that block a
phase must be resolved before that phase starts:

| Phase | Blocking decisions                                     |
| ----- | ------------------------------------------------------ |
| 3     | U-3 device event payloads, U-6 SOS escalation path     |
| 4     | U-4 schedule configuration rules, U-5 who may enter BP |
| 7     | U-1 authentication, U-2 real-time transport            |
