# Requirements — Pulse Care Dashboard

This document records the frontend requirements, safety constraints, assumptions and open
questions for the Pulse Care role-based dashboard. It is the reference for every later phase.

Status legend: **P1** = done in Phase 1 (foundation) · **Planned** = later phase
(see [development-roadmap.md](development-roadmap.md)).

## 1. Objective

A single, mobile-responsive web application with four independent role-based dashboards —
Patient, Doctor, Caregiver, Administrator — sharing components and styling, working on
desktops, laptops, tablets and smartphones. It runs on synthetic mock data until the FastAPI
backend is available.

## 2. Cross-cutting requirements

| ID   | Requirement                                                                | Status                         |
| ---- | -------------------------------------------------------------------------- | ------------------------------ |
| G-1  | Single codebase, feature-based modular architecture                        | P1                             |
| G-2  | Mobile-first responsive layout verified at 360, 390, 768, 1024, 1440 px    | P1 (shell)                     |
| G-3  | WCAG 2.2 AA accessibility target                                           | P1 (foundation), ongoing       |
| G-4  | Typed domain models; mock data kept separate from UI                       | P1                             |
| G-5  | Loading, empty, error, offline, stale-data and unavailable-data states     | Planned                        |
| G-6  | Missing readings are never shown as healthy/normal readings                | Enforced in models; UI planned |
| G-7  | Simulated SOS messages are never claimed as delivered to medical personnel | Enforced in models; UI planned |
| G-8  | Frontend route protection is UX only; backend enforces authorisation       | P1 (documented + guard)        |
| G-9  | No real patient data, passwords, tokens or private credentials             | P1                             |
| G-10 | Timezone-aware timestamps (ISO 8601 with offset), displayed in local time  | Models P1; formatting planned  |
| G-11 | Architecture ready for FastAPI integration (service layer, env config)     | P1 (foundation)                |

## 3. Patient dashboard

| ID   | Requirement                                                                             | Status                    |
| ---- | --------------------------------------------------------------------------------------- | ------------------------- |
| P-1  | Personalised health overview                                                            | Placeholder P1            |
| P-2  | Latest heart rate and heart rate history                                                | Planned                   |
| P-3  | ECG recording history                                                                   | Planned                   |
| P-4  | Activity information (MPU6050-derived)                                                  | Planned                   |
| P-5  | Blood pressure history                                                                  | Planned                   |
| P-6  | Wearable battery status and device connectivity status                                  | Planned                   |
| P-7  | ECG signal quality and electrode connection status                                      | Planned                   |
| P-8  | Notifications and notification history                                                  | Planned                   |
| P-9  | SOS assistance request and SOS delivery status                                          | Planned                   |
| P-10 | Caregiver authorisation                                                                 | Planned                   |
| P-11 | Profile and account settings                                                            | Planned                   |
| P-12 | Interface especially easy for elderly users (large text and targets, simple navigation) | Planned (tokens/shell P1) |

### 3.1 Electrode and device warning requirement (P-7, high priority)

When an electrode disconnects or the device reports unreliable electrode contact, the patient
must **immediately** see a prominent warning once the corresponding device event arrives.

The warning system must:

1. Support and clearly distinguish these conditions:
   - Electrode disconnected
   - Poor ECG signal quality
   - Motion-related signal interference
   - Wearable disconnected
   - Low battery
   - Electrode contact restored (recovery)
2. Keep unresolved warnings visible until resolved.
3. Prevent duplicate notifications for the same unresolved incident
   (de-duplication key: device + issue type).
4. Display a recovery confirmation when the issue is resolved.
5. Maintain a notification history.
6. **Not** claim the hardware can detect incorrect anatomical electrode placement. The AD8232
   lead-off detection reports loss of contact only, unless future device data confirms more.
7. Use a mock event mechanism behind an interface that a real-time backend event service
   (WebSocket or Server-Sent Events) can replace later.
8. Remain independent of the wearable's own buzzer/vibration alerts, which must work without
   the web application.

Phase 1 delivers the event model: `DeviceIssueType` and `DeviceEvent` (`issue_raised` /
`issue_resolved`) in [src/types/device.ts](../src/types/device.ts).

## 4. Doctor dashboard

| ID   | Requirement                                                   | Status         |
| ---- | ------------------------------------------------------------- | -------------- |
| D-1  | Assigned patient overview                                     | Placeholder P1 |
| D-2  | Searchable and filterable patient list; patient details       | Planned        |
| D-3  | Historical physiological measurements; heart rate trends      | Planned        |
| D-4  | ECG waveform and event strip review                           | Planned        |
| D-5  | Blood pressure history and measurement schedule configuration | Planned        |
| D-6  | Signal quality assessment and motion artefact information     | Planned        |
| D-7  | Recording coverage and missing data                           | Planned        |
| D-8  | Device connectivity information; monitoring adherence         | Planned        |
| D-9  | SOS requests and alert management                             | Planned        |
| D-10 | Clinical notes                                                | Planned        |
| D-11 | Authorised monitoring configuration                           | Planned        |

Constraints: prioritise clinically relevant information and efficient review. **Do not invent
diagnostic rules or medical thresholds.** Any classification (e.g. signal quality level, flagged
events) is displayed as reported by the device/backend.

## 5. Caregiver dashboard

| ID  | Requirement                                                                        | Status         |
| --- | ---------------------------------------------------------------------------------- | -------------- |
| C-1 | Authorised patient overview (only patients the caregiver is authorised to support) | Placeholder P1 |
| C-2 | Simplified monitoring information; device connectivity                             | Planned        |
| C-3 | Relevant notifications, SOS notifications, notification history                    | Planned        |
| C-4 | Alert acknowledgement                                                              | Planned        |
| C-5 | Blood pressure reminders and manual recording                                      | Planned        |
| C-6 | Profile and account settings                                                       | Planned        |

### 5.1 Blood pressure requirement (C-5, high priority)

Blood pressure is measured with a separate external monitor. The caregiver dashboard must
prominently display:

- Last recorded systolic and diastolic pressure (mmHg)
- Last measurement date and time
- Next scheduled measurement date and time, and remaining time until it
- Due and overdue indicators
- A **Record Measurement** button
- Measurement history

The measurement form captures: systolic (mmHg), diastolic (mmHg), actual measurement date and
time, optional notes, patient identifier, and the identity of the person recording it. The
source is stored as `manual_entry`.

Schedules are **clinician-defined and configurable** — no universal interval is hard-coded.
Supported states: `upcoming`, `due`, `overdue`, `completed`, `not_configured`.
Timestamps are timezone-aware and displayed in local time.

Phase 1 delivers `BloodPressureReading`, `BloodPressureSchedule` (interval or daily-times rule
with clinician-defined overdue window) and `BloodPressureScheduleStatus` in
[src/types/bloodPressure.ts](../src/types/bloodPressure.ts).

## 6. Administrator dashboard

| ID  | Requirement                                                       | Status         |
| --- | ----------------------------------------------------------------- | -------------- |
| A-1 | System overview                                                   | Placeholder P1 |
| A-2 | User management, role management, account activation/deactivation | Planned        |
| A-3 | Device registration and assignment                                | Planned        |
| A-4 | Patient–doctor and patient–caregiver associations                 | Planned        |
| A-5 | Device connectivity and synchronisation failure monitoring        | Planned        |
| A-6 | Audit logs                                                        | Planned        |
| A-7 | System configuration                                              | Planned        |

Constraint: administrators have **minimal access to sensitive clinical information**.

## 7. Domain models (Phase 1)

Defined in [src/types](../src/types):

| Model                                                       | File               |
| ----------------------------------------------------------- | ------------------ |
| `User`, `UserRole`, `Patient`, `Doctor`, `Caregiver`        | `user.ts`          |
| `Device`, `ElectrodeStatus`, `SignalQuality`, `DeviceEvent` | `device.ts`        |
| `HeartRateReading`, `EcgRecording`                          | `monitoring.ts`    |
| `BloodPressureReading`, `BloodPressureSchedule`             | `bloodPressure.ts` |
| `Notification`, `Alert`, `SosEvent`                         | `notification.ts`  |
| `Session`                                                   | `auth.ts`          |

Design choices: nullable fields (`bpm: number | null`, `batteryLevelPercent: number | null`)
represent "not available" explicitly; `SosEvent.isSimulated` flags mock SOS events; SOS status
values only claim what has been confirmed.

## 8. Assumptions

1. The backend will be a FastAPI REST API, with a real-time channel (WebSocket or SSE) for device
   events and SOS; field names will be agreed and mapped at the service layer.
2. Timestamps from the backend are ISO 8601 strings that include a UTC offset.
3. Signal quality levels and "device-flagged events" are computed by the device/backend, not the
   frontend.
4. One wearable is assigned to at most one patient at a time.
5. A patient may have several doctors and several authorised caregivers.
6. English is the initial UI language.
7. Patients and caregivers will mostly use smartphones; doctors and administrators mostly
   desktops/laptops.

## 9. Unresolved decisions

| #   | Question                                                                                      | Owner                      |
| --- | --------------------------------------------------------------------------------------------- | -------------------------- |
| U-1 | Authentication method (JWT in HttpOnly cookie vs. other), session timeout, MFA for clinicians | Backend team               |
| U-2 | Real-time transport: WebSocket vs. Server-Sent Events vs. polling fallback                    | Backend team               |
| U-3 | Exact device event payloads and lead-off reporting from firmware                              | Hardware team              |
| U-4 | Who may configure blood pressure schedules (doctor only?) and allowed rule types              | Clinical advisor           |
| U-5 | Whether patients may enter blood pressure themselves, or only caregivers                      | Clinical advisor           |
| U-6 | SOS escalation path and which recipients/channels (in-app, push, SMS)                         | Project team               |
| U-7 | Localisation (Sinhala/Tamil) requirements                                                     | Project team               |
| U-8 | Data retention and what administrators may see in audit logs                                  | Project team / ethics      |
| U-9 | Thresholds for "stale" data per data type                                                     | Clinical advisor + backend |
