# BIZBOX 360 V10.0.0 — Automated Test Report

**Package**: `bizbox-platform@10.0.0`  
**Executed Against**: `http://localhost:3000` (`DEMO_MODE`)

## Verification Summary
| Check | Command | Result |
|---|---|---|
| Production Build | `vite build` (`compile_applet`) | **PASSED** — Build succeeded |
| TypeScript Typecheck | `tsc --noEmit` (`lint_applet`) | **PASSED** — 0 errors |
| Deterministic Unit Tests | `npm test` (`tsx scripts/run-tests.ts`) | **39 passed, 0 failed** |
| Live API & SPA Smoke Tests | `npm run smoke` (`node scripts/smoke-test.mjs`) | **60 passed, 0 failed** |

## V10.0 Coverage Highlights
- `computeRevenueAllocations` rejects `NaN`, negative inputs, and fund policies `> 100%`; exact drift reconciliation (`reconciledExact === true`); `hasDuplicateAllocation` detects duplicate `(period, policyVersion)`.
- `isParticipantRegistered` disambiguates two distinct `personId`s sharing the identical display name `Nguyễn Minh Tuấn`.
- `validateInterlinkReferences` blocks self-links and orphan references; `canViewInterlink` blocks `private` links from `public`/other organizations and blocks unconsented records.
- `escapeCsvCell` / `generateCsrReportCsv` neutralizes formula injection prefixes (`=`, `+`, `-`, `@`, `\t`, `\r`).
- `validateSnapshotEnvelope` rejects invalid JSON, future schema versions (`> 10`), and strips `__proto__`.
- `WORKFLOW_DEFINITIONS` covers all 13 workflows; `transitionWorkflow` blocks invalid jumps, maker-checker self-approvals, and missing evidence.
- All 9 `ECOSYSTEM_CONNECTORS` report `verifiedConnected: false` and `liveSyncEnabled: false`.
- `resolveEffectiveEntitlements` deduplicates overlapping features (`showroom_analytics`, `company_profile`) and computes overlap credit; `separateFinancialBuckets` rejects negative inputs.
- All 9 new V10 SPA routes (`/inbox`, `/activity`, `/tasks`, `/approvals`, `/notifications`, `/command-center`, `/search`, `/integrations`, `/entitlements`) plus `/event/nonexistent-event-slug-check` return `200 text/html`, and missing `/api/*` endpoints return `404 application/json`.
- `/api/v1/health` reports `databaseConnected: false` and all 13 commercial feature flags equal `false`.

## Manual Verification Note
- Interactive browser checks on desktop/mobile viewports (map clustering toggle, JSON backup download/upload, and visual layout checks) were not executed via a headless browser in this session and remain ready for user spot-checking in preview.
