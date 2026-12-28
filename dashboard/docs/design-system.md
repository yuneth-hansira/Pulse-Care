# Design System — Pulse Care Dashboard

The visual language should feel **calm, modern, trustworthy and accessible**: light blue and
white, spacious layouts, clear hierarchy and restrained use of colour. Red is reserved for
urgent warnings and SOS.

All tokens live in [src/styles/theme.css](../src/styles/theme.css) and are exposed by
Tailwind CSS v4 as utilities (`bg-primary`, `text-fg-muted`, `shadow-card`, ...) and as CSS
variables (`var(--color-primary)`) for charts and SVG.

> Never hard-code hex values in components. Add or change a token instead.

## 1. Colour tokens

### Specified palette

| Token                | Utility examples             | Hex       | Use                                         |
| -------------------- | ---------------------------- | --------- | ------------------------------------------- |
| `--color-primary`    | `bg-primary`, `text-primary` | `#2563EB` | Primary actions, links, active navigation   |
| `--color-secondary`  | `bg-secondary`               | `#60A5FA` | Chart series, decoration — **not for text** |
| `--color-background` | `bg-background`              | `#F4F8FD` | App background                              |
| `--color-surface`    | `bg-surface`                 | `#FFFFFF` | Cards, panels, dialogs                      |
| `--color-fg`         | `text-fg`                    | `#172B4D` | Primary text                                |
| `--color-fg-muted`   | `text-fg-muted`              | `#52647A` | Secondary text                              |
| `--color-accent`     | `text-accent`                | `#0D9488` | Accent icons, large text, chart series      |
| `--color-success`    | `text-success`               | `#15803D` | Resolved / healthy-connection states        |
| `--color-warning`    | `text-warning`               | `#B45309` | Attention needed (e.g. poor signal, due BP) |
| `--color-critical`   | `bg-critical`                | `#DC2626` | Urgent warnings and SOS only                |
| `--color-border`     | `border-border`              | `#DFE8F3` | Card outlines, dividers                     |

### Derived tokens (added for interaction and accessibility)

| Token                                                                   | Hex                   | Reason                                                                               |
| ----------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------ |
| `--color-primary-hover`                                                 | `#1D4ED8`             | Hover/pressed state for primary buttons                                              |
| `--color-primary-soft`                                                  | `#EAF2FE`             | Selected navigation, subtle highlight backgrounds                                    |
| `--color-accent-strong`                                                 | `#0F766E`             | Teal for normal-size text (the specified teal is below 4.5:1 on white)               |
| `--color-input-border`                                                  | `#7A8CA3`             | Form control borders need ≥ 3:1 contrast (WCAG 1.4.11); `#DFE8F3` is decorative only |
| `--color-surface-subtle`                                                | `#F8FBFF`             | Table header tint and inset summary panels                                           |
| `--color-info`, `--color-info-soft`                                     | `#2563EB` / `#EAF2FE` | Informational badges and banners                                                     |
| `--color-success-soft`, `--color-warning-soft`, `--color-critical-soft` | tints                 | Backgrounds for status banners (text stays `fg` or the strong status colour)         |
| `--color-critical-hover`                                                | `#B91C1C`             | Hover state for SOS/critical buttons                                                 |

### Contrast reference (approximate, against white `#FFFFFF`)

| Foreground                                 | Ratio  | Normal text (4.5:1)    | Large text / UI (3:1) |
| ------------------------------------------ | ------ | ---------------------- | --------------------- |
| Primary text `#172B4D`                     | ~14:1  | ✅                     | ✅                    |
| Secondary text `#52647A`                   | ~6:1   | ✅                     | ✅                    |
| Primary `#2563EB` (and white on primary)   | ~5.2:1 | ✅                     | ✅                    |
| Success `#15803D`                          | ~5:1   | ✅                     | ✅                    |
| Warning `#B45309`                          | ~5:1   | ✅                     | ✅                    |
| Critical `#DC2626` (and white on critical) | ~4.8:1 | ✅                     | ✅                    |
| Accent teal `#0D9488`                      | ~3.7:1 | ❌ use `accent-strong` | ✅                    |
| Secondary blue `#60A5FA`                   | ~2.5:1 | ❌                     | ❌ decoration only    |

Values should be re-verified with a contrast checker when tokens change.

### Status colour rules

- **Never rely on colour alone.** Every status also has an icon and a text label
  (e.g. ⚠ "Electrode disconnected").
- **Critical (red)**: SOS, electrode disconnected, wearable disconnected during monitoring —
  final mapping to be confirmed in the warning-system phase.
- **Warning (amber)**: poor signal quality, motion interference, low battery, BP due/overdue.
- **Success (green)**: recovery confirmations ("Electrode contact restored").
- **Unavailable data** uses neutral grey text such as "No reading" — never green.

## 2. Typography

- Typeface: **Inter** (variable, self-hosted), system-UI fallback.
- Base size 16 px; never below 14 px for content text (12 px only for non-essential captions
  and badges).
- Suggested scale (Tailwind): page title `text-2xl sm:text-3xl font-semibold`, section title
  `text-lg font-semibold`, body `text-base`, secondary `text-sm text-fg-muted`.
- Patient views use one step larger text for key values (e.g. heart rate `text-4xl`+).
- Line length for paragraphs ≤ ~75 characters (`max-w-prose`).

## 3. Spacing, shape and elevation

- Tailwind's 4 px spacing scale. Common rhythm: `gap-4`/`gap-6` between blocks, `p-5 sm:p-6`
  inside cards, page padding `px-4 sm:px-6 lg:px-8`.
- Radius: `rounded-card` (16 px) for cards, `rounded-control` (12 px) for buttons and inputs.
- Shadows: `shadow-card` (subtle) for cards, `shadow-overlay` for dialogs/popovers only.
- Prefer whitespace and borders over extra cards and badges.

## 4. Components and interaction

- Minimum touch target **44 × 44 px** (`min-h-11`); primary patient actions 56 px (`min-h-14`).
- Visible focus ring on every interactive element (3 px primary outline, global style).
- Transitions limited to colour/width changes (~150–200 ms); disabled when the user prefers
  reduced motion.
- Outline icons from Lucide, `size-5` in controls, always `aria-hidden` when next to text;
  icon-only buttons (`IconButton`) require `aria-label`.
- Buttons: `primary`, `secondary`, `ghost`, `critical` (SOS/urgent only), with built-in loading
  state (`aria-busy`).
- **Core UI library** (`src/components/ui/`): `Button`, `IconButton`, `Card` (+ header/content/footer),
  `Input`, `Textarea`, `Select`, `Checkbox`, `FormField`, `SearchInput`, `StatusBadge`, `Tabs`
  (arrow/Home/End keyboard support), `Dialog` (Escape + focus trap + focus return), `Sheet`,
  `Skeleton`, `DataTable`, `ResponsiveCardList`.
- **Feedback & data states** (`src/components/common/`): `NotificationBanner`, `AlertBanner`
  (persistent `role="alert"`), `LoadingState`, `EmptyState`, `ErrorState`, `OfflineBanner`,
  `StaleDataNotice`, `UnavailableValue` (neutral `—`, never zero or green).
- **Healthcare & charts** (`src/components/healthcare/`, `src/components/charts/`):
  `VitalSignCard`, `DeviceStatusCard`, `BatteryIndicator`, `ConnectionIndicator`,
  `SignalQualityIndicator`, `ElectrodeStatusIndicator`, `MeasurementReminder`,
  `MonitoringStatus`, `NotificationItem`, `HeartRateChart`, `BloodPressureChart`, `ActivityChart`
  (all charts set `connectNulls={false}` so missing readings stay visible as gaps).
- **Interactive preview**: Run `npm run dev` and open `/dev/ui` to inspect every component and
  toggle all 10 demonstration scenarios.

## 5. Responsive layout

| Width                                      | Layout                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------- |
| < 768 px (phones, verified at 360 and 390) | Compact header, single column, bottom navigation, no horizontal scrolling |
| 768–1023 px (tablet)                       | Sidebar starts collapsed as an icon rail; toggle in header; adaptive grid |
| ≥ 1024 px (laptop/desktop, 1440)           | Persistent expanded sidebar, top header, multi-column dashboard           |

Guidelines for later phases: tables become stacked cards on phones; charts use
`ResponsiveContainer` with a fixed height; dialogs become full-screen sheets on phones; forms
are single-column on phones.

## 6. Elderly-friendly patient interface

- Few navigation items with icon **and** label.
- Large key numbers with units and plain-language status ("Heart rate: 72 bpm, updated 2 min
  ago").
- One primary action per screen region; SOS clearly separated and confirmed to avoid
  accidental activation.
- Plain language, no medical jargon or abbreviations without explanation.

## 7. Things to avoid

Excessive gradients, heavy animation, glassmorphism, crowded screens, decorative elements, an
excess of badges/cards, and generic "AI dashboard" styling. Red must not be used decoratively.

## 8. Accessibility checklist (WCAG 2.2 AA)

- [ ] Text contrast ≥ 4.5:1 (≥ 3:1 large text); UI component boundaries ≥ 3:1
- [ ] All functionality available by keyboard; logical focus order; visible focus
- [ ] Skip link to main content (implemented in `DashboardLayout`)
- [ ] Landmarks: `header`, `nav` (labelled), `main`
- [ ] Form fields with visible labels, error messages linked via `aria-describedby`
- [ ] Live regions (`role="alert"` / `aria-live`) for new urgent warnings
- [ ] Content reflows at 320 CSS px without horizontal scrolling
- [ ] Target size ≥ 24 × 24 px (we use 44 px)
- [ ] Respects `prefers-reduced-motion`
