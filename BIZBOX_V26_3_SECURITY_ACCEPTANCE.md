# BIZBOX V26.3 – Security Acceptance Report

- **Production Database**: `dknrnzxwgqkfdtscrqkv` (**NOT MODIFIED** in V26.3)
- **Schema Baseline**: `107` public tables, Migrations `#1–#18` complete, `133 PASS, 0 WARN, 0 FAIL` (last verified Production post-check)
- **New SQL Migrations Added**: **0** (`supabase/migrations` remains 18 SQL files)
- **Commercial Feature Flags**: **19/19 strictly `false`** (`13 V23 + 3 V24 + 3 V26`)

## Security Controls Verified in V26.3

| Control | Evidence | Result |
| --- | --- | --- |
| No hardcoded API keys / secrets | Client code uses only `Authorization: Bearer <session token>` from `AuthContext`; no secrets written into repo or exports. | **PASS** |
| Production DB isolation | Zero SQL migrations, zero seed writes, zero destructive commands executed against Supabase. | **PASS** |
| Tenant isolation (API & UI) | `api/v1/websites/index.ts`, `domains.ts`, `leads.ts`, `nexo/connections.ts` strictly enforce `session.orgId === requestedOrgId` or `platform_admin + MFA AAL2`. Frontend never trusts or sends fake hardcoded fixture UUIDs in non-DEMO mode. | **PASS** |
| MFA AAL2 Enforcement | Cross-tenant admin reads/writes and `/api/v1/admin/master-data` require `aal === 'aal2'`; UI renders explicit `mfa_required` card instead of bypassing or masking with demo data. | **PASS** |
| Zero DEMO fallback in Production | On `401`/`403`/`503`/`5xx`/network timeout, Website Factory renders explicit diagnostic error cards with exact HTTP status — never synthetic demo sites. | **PASS** |
| No auto-publish of unapproved orgs | Provisioned websites default to `draft` (`noindex`); Publish button & backend `canPublishWebsite()` block unapproved orgs (`serverOrgApproved === false`). | **PASS** |
| Safe content & XSS protection | Existing `sanitizeCmsContent`, `detectUnsafeMarkup`, and `sanitizeHexColor` preserved intact. | **PASS** |
| Commercial flags locked | All 19 flags remain `false` (no live payments, payouts, custom domains, or live NEXO sync). | **PASS** |
| External ROAR domain untouched | `https://roarcoffee.vn` DNS and live site were read-only inspected and never modified. | **PASS** |
| Read-only catalog export | `ROAR_PRODUCT_MASTER.json` & CSVs exported strictly from public workbook (`ROAR-Coffee-V3/main`) with zero fabricated credentials, legal IDs, or image URLs. | **PASS** |
