# BIZBOX 360 V10.0 — Release Notes

**Version**: `bizbox-platform@10.0.0` · **API**: `10.0.0-demo`

## Highlights
- **Critical Bug & Security Fixes**:
  - Revenue Allocation Engine hardened against `NaN`, negative inputs, `>100%` policies, rounding drift (`reconciledExact`), and duplicate `(period, policyVersion)` runs.
  - Event Hub renders an explicit `404 · EVENT NOT FOUND` state for unknown slugs (never falls back to another event), syncs tab/event state on route change, supports group `participantCount` registration, cancellation with automatic waitlist promotion, and disambiguates users by stable `participantId`.
  - Removed hardcoded `'co-ergoviet'` references in `EventsHubView`, `CommunityImpactView`, and `InterlinkExplorerView`.
  - Interlink Explorer enforces canonical entity selectors, reference existence validation, self-link prevention, consent enforcement, and `public`/`members`/`private` visibility checks.
  - CSR CSV exports neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`).
- **Unified Engines & Workspaces**:
  - Unified Business Super ID (`src/lib/identity.ts`) & Data Foundation (`src/lib/dataFoundation.ts`) with non-destructive V9→V10 migration and prototype-safe JSON backup/restore.
  - Unified Workflow Engine (`src/lib/workflowEngine.ts`) covering 13 workflows with maker-checker and evidence guards.
  - New routes & modules: `/command-center` (9 role views), `/inbox` (`/activity`, `/tasks`, `/approvals`, `/notifications`), `/search` (Universal Search V3), `/integrations` (9 connectors), `/entitlements`.
  - `BizboxMap.tsx` upgraded with marker clustering toggle (`>= 6` pins) and accessible list fallback.
  - Admin Control Tower upgraded to `Quản trị V10.0` with live data integrity diagnostics and JSON snapshot backup/restore.
- **Commercial Safety**: All 13 commercial feature flags remain `false` server-side.
