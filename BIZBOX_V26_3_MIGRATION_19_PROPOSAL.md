# BIZBOX V26.3 – Migration #19 Proposal v2 (Security Hotfix — Technical Review Only)

> **STOP — PRODUCTION EXECUTION NOT AUTHORIZED.**
> Updated against independent ChatGPT SQL review of commit `9373251f10dddd745173b7c08c4882e39f266f64`. Stored strictly outside `supabase/migrations/`. Migrations `#1–#18` remain untouched (`18` files, `107` tables in Production).

## 1. P0/P1 Security Findings Addressed in v2

| Finding | Severity | Resolution in Migration #19 v2 |
| --- | :---: | --- |
| Permissive legacy `FOR ALL` RLS policies (`v14_products`, `v14_product_variants`, `v14_inventory`) bypassed new `brand_id`/`location_id` columns | **P0** | Replaced with 12 granular policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) enforcing brand/location/product intersection |
| Legacy `NULL` `brand_id` / `location_id` handling undefined | **P0** | Explicitly restricted to org-scoped owners/admins (`approved` public product SELECT preserved); **never** leaked to brand- or location-restricted members |
| Shared multi-brand location cross-brand leak | **P0** | Optional `brand_id` on `scope_type = 'location'` pins staff strictly to `(location_id, brand_id)`; trigger `v26_3_validate_location_brand_scope()` verifies active link |
| Read / Write / Manage / Consolidated permissions collapsed | **P0** | Split into 10 dedicated helpers (`can_manage_org`, `can_view_consolidated_org`, `can_read_brand`, `can_write_brand`, `can_read_location`, `can_write_location`, `can_read_product`, `can_write_product`, `can_read_inventory_row`, `can_write_inventory_row`) |
| `service_role` bypasses RLS | **P0** | Audited all `api/` routes below; server-side brand/location checks mandated before enabling non-owner multi-brand API writes |
| Dry-run used psql-only `\i` | **P0** | `BIZBOX_V26_3_MIGRATION_19_DRY_RUN.sql` is now **100% standalone Supabase SQL Editor compatible** (zero `\i`, inline DDL + real `SET LOCAL ROLE authenticated` tests + `PASS/WARN/FAIL` output + `ROLLBACK`) |
| Rollback skipped `is_demo` / audit / populated added columns | **P0** | v2 checks **ALL 6 new tables** (any row) + **ALL 4 added columns** (any non-NULL) and restores exact original legacy RLS policies & CHECK constraint |
| Multi-level `parent_location_id` cycles (`A→B→C→A`) | **P1** | Recursive CTE trigger `v26_3_prevent_location_cycle()` uses a full-graph post-statement cycle guard (no depth cap) with transaction-scoped serialization; concurrent-session verification remains HOLD |
| `franchise_partner` vs company-owned branch | **P1** | `chk_v26_3_franchise_isolated` requires `is_independent_partner = true`, `dependent_tax_code IS NULL`, `is_shared_multi_brand = false` |

## 2. Audit of `service_role` API Paths (Bypass RLS!)

Because **`service_role` bypasses PostgreSQL RLS**, database policies alone do NOT protect endpoints that query with `SUPABASE_SERVICE_ROLE_KEY`:

| Path | Auth Mode | Tables Accessed | Required Server-Side Guard |
| --- | --- | --- | --- |
| `api/v1/websites/index.ts`, `domains.ts`, `leads.ts` | `service_role` via `v26WebsiteStore.ts` | `v26_business_websites`, `domains`, `leads` | Currently enforces `session.orgId === site.orgId` or MFA AAL2 `platform_admin`. Before granting non-owner brand-scoped access, MUST also check `v26_3_can_read_brand`/`write_brand` server-side! |
| `api/v1/admin/master-data.ts`, `overview.ts`, `audit.ts` | `service_role` via `adminOps.ts` | `v14_organizations`, admin domains | Protected by `authorizeAdminWithMfa` (AAL2). Keep org/brand/location scopes read-audited. |
| `api/v1/ecosystem/interest.ts` | `service_role` | `v23_business_interest_leads` | Public lead capture only — no tenant read leak. |
| `api/_shared/v24OnboardingStore.ts` | `service_role` | `v24_onboarding_applications`, docs | Protected by independent reviewer guard & `org_id` filter. |
| Orders / RFQ / CRM (`v14_orders`, `v14_procurement_requests`, `v24_growth_crm_records`) | RLS (`authenticated`) or `service_role` | `v14_orders`, `v14_procurement_requests` | Scoped strictly by `org_id` today; add nullable `brand_id`/`location_id` in a future reviewed phase ONLY if multi-brand order splitting is approved. |

## 3. Read-Only Entity Discovery Queries (For TIM — `NOT RUN` in Sandbox)
No `DATABASE_URL` / `SUPABASE_URL` exists in the AIS sandbox. Execute these read-only queries on `dknrnzxwgqkfdtscrqkv`:
```sql
SELECT id, slug, legal_name, trading_name, tax_id, org_type, verification_status
FROM public.v14_organizations
WHERE lower(legal_name) LIKE '%ag%' OR lower(coalesce(trading_name,'')) LIKE '%roar%' OR lower(slug) LIKE '%roar%' OR lower(slug) LIKE '%ag%';

SELECT count(*) AS public_table_count FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
```

## 4. Supabase Free Impact Assessment
- Storage: `< 0.5 MB` (negligible vs `500 MB` Free limit).
- New extensions / connections / Edge Functions / Realtime channels: **0**.

## 5. Honest Test Execution Status
- **Prior AIS isolated PostgreSQL execution**: **`NOT RUN`** inside AIS sandbox (no `psql`, `postgres`, `initdb`, `docker`, or `/usr/lib/postgresql` installed in container). TIM must paste **`BIZBOX_V26_3_MIGRATION_19_DRY_RUN.sql`** into **Supabase SQL Editor** (safe `BEGIN ... ROLLBACK`) on a staging clone or test window to obtain actual PostgreSQL `PASS/WARN/FAIL` output before any Production decision.
- **Automated Server/Engine & Static SQL Verification**: Executed via `npx tsx scripts/verify-v26-3-migration-19.ts` (tests actual `evaluateHierarchyAccess` across all 7 personas + API authorization boundaries + SQL structural integrity).

## 6. Independent reconciliation — HOLD (not production approved)

Exact AIS baseline 5437ff972faeadf3e47e49f4dc9391e48dbf4693 independently reproduced three security failures and an empty rollback dependency failure. The review-only correction separates anon public-approved product/variant policies from authenticated helper policies; pairs authorized brand and location in one scope for inventory reads; rejects deep cycles without a depth cap, serializes hierarchy changes, and refuses stale isolation levels; locks all rollback tables and drops the dependent new group policy first.

The exact standalone SQL dry-run executes 31 checks successfully on a disposable synthetic PGlite PostgreSQL fixture and rolls back all new objects. Empty rollback restores the schema. Run the independent fixture via PGLITE_MODULE=<installed PGlite ESM entry> node scripts/verify-v26-3-migration-19-pglite.mjs. This is not a full copy of the production baseline.

**Remaining gates:** independent concurrent PostgreSQL sessions; complete server-side service_role authorization for websites/orders/CRM/RFQ and all role-specific writes; role escalation boundaries, legacy data/full production baseline, and reviewed backup before any SQL application. No live flags, commerce, production migration, or deployment approval.

## 7. Narrow scoped editor moderation correction — HOLD

On canonical review baseline 170834996eb2f3fb85ca872c6fa8f475e019300b, an authenticated ROAR brand_editor could change a draft product directly to approved. The new product-row trigger checks the actual authenticated database role, active verified editor scope, old and new rows, and existing independent org-management or verified platform AAL2 authorization. Editors without that stronger authorization may insert and edit only an unapproved draft, cannot change its moderation/owner-approved state, cannot seed approved products, and cannot edit already-published products. A combined brand_manager + brand_editor assignment remains draft-limited unless independently authorized as an org manager; no new role grants or moderator privileges are introduced. Existing trusted service_role operations are unchanged and still require server-side authorization review.

Disposable synthetic PGlite: standalone 37/37 PASS, zero persisted hierarchy tables; verified editor draft create/edit, publish/owner_approved UPDATE denial, approved INSERT denial, approved-product edit denial, and existing org-owner approval preservation. Separate active platform-admin + editor synthetic identity denied at AAL1, denied with a forged service-role claim under the actual authenticated DB role, and allowed at AAL2 (existing baseline helper), existing service_role path allowed, and rollback/guard tests passed. This does **not** establish full production authorization or replace real Supabase JWT/session validation.

Remaining HOLD: full role-specific moderation rules (including product variants under an approved parent and brand_manager permissions), server-side service_role actor authorization, concurrent graph sessions, full production baseline/backup. Never execute production migration without independent acceptance and explicit approval.
