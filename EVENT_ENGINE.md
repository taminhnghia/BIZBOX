# BIZBOX 360 V9.0 — Unified Event Engine

## Canonical Architecture
Starting in V9.0, `/events` renders a **single canonical Event Engine** (`src/modules/EventsHubView.tsx`) shared by Trade Events, Mega Day 2027, Community Impact campaigns, Sponsorship slots, and the Interlink Explorer.

## Implemented Capabilities
- **Routes**: `/events`, `/event/:slug`, `/events/calendar`, `/events/map`, `/event-studio`, `/mega-day`, `/awards`.
- **Event Kinds**: Trade, Networking, Mega Day, Community, Environment (Green Day), Health/Blood Donation (Red Day), Sports/Marathon, Family/Cultural, and Awards.
- **8-Type Registration & Uniqueness**: `isParticipantRegistered` prevents duplicate active registrations per `(eventId, participantKey)`. Check-in uses local QR code rendering (`QrCodeSvg`).
- **Sponsorship Marketplace**: Sponsorship slots are transparently labeled **Sponsored** and remain strictly decoupled from Trust scores and Awards eligibility.
- **Safety & Compliance Disclosures**:
  - **Run for Good / Marathon**: Demo route disclaimer — requires official municipal/safety permits before commercial launch.
  - **Red Day (Blood Donation)**: Medical screening, blood types, and health records are strictly excluded from the platform.
  - **Pickleball / Sports Festival**: Explicit no-gambling notice.
  - **Business & Impact Awards**: `isPaidAward: false` with conflict-of-interest disclosure support.
- **Feature Flag**: `LIVE_EVENT_PAYMENTS` remains `false` in `DEMO_MODE`.

## V12.2 Extension — 8-Stage Lifecycle & API Security (`/community-events`)
- `src/lib/communityEventsV2Engine.ts` adds the 8-stage workflow (`proposal` → `approval` → `publication` → `registration` → `participation` → `evidence_verification` → `impact_reporting` → `feedback`) with Maker-Checker approval check (`SELF_APPROVAL_BLOCKED`).
- `registerForEventV2()` enforces capacity with automatic `waitlisted` overflow; `verifyQrCheckin()` validates check-in tags.
- `GET /api/v1/events/overview` strips `qrCheckinSecretTag` from every event object before returning JSON responses (verified by smoke test).

