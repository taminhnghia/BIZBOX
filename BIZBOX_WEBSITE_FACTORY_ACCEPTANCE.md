# BIZBOX Website Factory Acceptance Report

- **Module**: `src/modules/websites/WebsiteFactoryBuilderView.tsx`
- **Backend APIs**: `api/v1/websites/index.ts`, `domains.ts`, `leads.ts`, `sitemap.ts`, `api/v1/nexo/connections.ts`
- **Live Production Verification**: **PENDING DEPLOY & AUTHENTICATED RETEST** (do not mark Go Live before retest on `https://bizbox-nine.vercel.app`)

## Runtime & UX Hardening Verified in Code

| Criterion | Before V26.3 | After V26.3 | Status |
| --- | --- | --- | --- |
| Loading spinner resolution | Infinite spinner when `!activeSite \|\| !draftCms` after `loading === false` | Spinner renders strictly while `loading \|\| orgsLoading`; explicit state cards afterward | **FIXED** |
| Error classification | Blind `Promise.all` + `.json()`, showed only `NETWORK_ERROR` | `fetchJsonWithTimeout` (12s) + HTTP status classification: `auth_required` (401), `mfa_required` (403), `permission_denied` (403), `not_eligible` (403), `config_required` (503), `server_error` (5xx), `network_error` + Retry button | **FIXED** |
| Hardcoded fixture UUID in Production | Always queried `00000000-0000-4000-8000-0000000000a6` | Non-DEMO mode loads real authorized orgs via `/api/v1/admin/master-data` (MFA AAL2) or own `memberships`/`activeOrgId` | **FIXED** |
| Enterprise context from Company Studio | Lost (`navigate('/website-factory')`) — always reset to AG | Preserved via `/website-factory?slug=<slug>&orgId=<id>`; never silently swaps ROAR to AG | **FIXED** |
| Empty state & Draft Creation | Buttons disabled with no explanation or CTA | Explicit `wf-empty-state` card with **Khởi tạo website nháp miễn phí** CTA + `title` tooltips on disabled Save/Publish buttons | **FIXED** |
| Test Fixture labeling | Hardcoded `(Test Fixture)` suffix in dropdown | Real orgs tagged `REAL`/`DEMO`; DEMO sandbox uses separate `TEST FIXTURE` status badge | **FIXED** |
| Compact layout density | Tall legacy `p-6`/`rounded-2xl` header | `CompactPageHeader` + single-row tenant/status bar + `WorkspaceTabs` | **FIXED** |
| Security & Publishing | Draft-only, no auto-publish, MFA AAL2 enforced | Unchanged and strictly enforced on backend | **PASS** |
