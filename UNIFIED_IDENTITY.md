# BIZBOX 360 V10.0 — Unified Business Super ID

Implemented in `src/lib/identity.ts`.

## Core Entities
- **`SuperPerson`**: Identified by stable `personId` (never by display name alone). Two seeded demo accounts intentionally share the display name `Nguyễn Minh Tuấn` (`per-minhtuan` and `per-minhtuan-2`) to prevent duplicate-name registration collisions.
- **`SuperOrganization`**: Canonical organization entity (`organizationId`, `legalEntityId`, `taxCode`, `branches`, `brandIds`, `partnerId`, `workspaceId`, and multiple concurrent `activities`).
- **`SuperMembership`**: Maps a `personId` to one or more `organizationId`s with explicit permissions (`view`, `edit`, `approve`, `admin`, `organizer`) and status.

## Auth Adapter Contract
- `demoAuthAdapter`: Active in `DEMO_MODE`; returns seeded `per-minhtuan` and `isLiveAuthEnabled() === false`.
- `productionAuthAdapterStub`: Disabled placeholder for future Supabase Auth / SSO integration; never fakes an active server session.

## Key V10 Fixes
- Removed hardcoded `'co-ergoviet'` org identifiers from `EventsHubView.tsx`, `CommunityImpactView.tsx`, and `InterlinkExplorerView.tsx`; all actions now scope to the active organization from `AppContext`.
- Event registration uniqueness (`isParticipantRegistered`) checks stable `participantId || participantKey` rather than display name.
