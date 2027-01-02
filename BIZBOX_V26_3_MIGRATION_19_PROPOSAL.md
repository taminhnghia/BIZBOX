# BIZBOX V26.3 – Migration #19 Proposal (Technical Review Only)

> **STOP — PRODUCTION EXECUTION NOT AUTHORIZED.**
> This file package sits in the repository root for **technical review only**, **NOT** inside `supabase/migrations/`. Historical Migrations `#1–#18` remain strictly untouched (`18` files, `107` public tables in Production `dknrnzxwgqkfdtscrqkv`).

## 1. Existing Data Reconciliation & Read-Only Discovery Queries

Because the AIS sandbox has **no** `DATABASE_URL` / `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`, live discovery is **`NOT RUN`**. TIM must execute these **read-only** queries on `dknrnzxwgqkfdtscrqkv` before authorizing any dry-run:

```sql
-- 1) Discover existing AG & ROAR Coffee organization rows (READ-ONLY)
SELECT id, slug, legal_name, trading_name, tax_id, org_type, verification_status, created_at
FROM public.v14_organizations
WHERE lower(legal_name) LIKE '%ag%'
   OR lower(coalesce(trading_name, '')) LIKE '%roar%'
   OR lower(slug) LIKE '%roar%'
   OR lower(slug) LIKE '%ag%'
ORDER BY created_at ASC;

-- 2) Check existing website rows & free-plan entitlements (READ-ONLY)
SELECT w.id, w.org_id, w.slug, w.publication_status, e.plan_code, e.max_websites
FROM public.v26_business_websites w
LEFT JOIN public.v26_website_entitlements e ON e.org_id = w.org_id
ORDER BY w.created_at ASC;

-- 3) Verify baseline table count & migrations #1-#18 intact (READ-ONLY)
SELECT count(*) AS public_table_count
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
```

## 2. Why Migration #19 Is Needed (Strict Gap Summary)

Migrations `#1–#18` already cover legal entities (`v14_organizations`), org memberships (`v14_organization_memberships`), products (`v14_products`), inventory (`v14_inventory`), websites (`v26_business_websites`, `v26_website_entitlements`), and NEXO connectors (`v26_nexo_org_connections`).

**Remaining gaps** preventing DB-level multi-brand, multi-branch, and multi-location security:
1. No `business_groups` rollup entity.
2. Legacy `v11_brands` uses `TEXT` keys (no UUID FK to `v14_organizations`).
3. No `org_locations` table (branches, business units, retail stores, factories, warehouses, showrooms, distribution centers, franchise partners).
4. No `location_brands` join table for **shared multi-brand locations**.
5. No `membership_scopes` table for **brand-level** and **location-level** PostgreSQL RLS isolation.
6. No nullable `brand_id` / `location_id` composite tenant-consistent FKs on `v14_products`, `v14_inventory`, `v26_business_websites`.
7. `v26_nexo_org_connections` CHECK lists 8 connectors (missing `'nexa'` and `'roar-coffee-v3'`).

## 3. Minimal Additive Design (Zero Duplicate Tables, Zero Breaking Changes)

| Object | Type | Purpose |
| --- | --- | --- |
| `public.v26_3_business_groups` | New Table | Optional parent rollup group across multiple legal entities |
| `public.v26_3_org_brands` | New Table | UUID-linked brands owned by `v14_organizations` (`UNIQUE (id, org_id)`) |
| `public.v26_3_org_locations` | New Table | Branches, business units, stores, factories, warehouses, HQ, offices, franchise partners (`UNIQUE (id, org_id)`) |
| `public.v26_3_location_brands` | New Table | Shared multi-brand location mapping (same-org composite FKs!) |
| `public.v26_3_membership_scopes` | New Table | User-to-scope assignments (`organization` / `brand` / `location`) tied to `v14_organization_memberships` |
| `public.v26_3_hierarchy_audit_logs` | New Table | Append-only audit log protected by `v26_block_audit_mutation()` |
| `v14_organizations.business_group_id` | Nullable Column | Backward-compatible link to `v26_3_business_groups` |
| `v14_products.brand_id` | Nullable Column | Composite FK `(brand_id, org_id)` to `v26_3_org_brands` |
| `v14_inventory.location_id` | Nullable Column | Composite FK `(location_id, org_id)` to `v26_3_org_locations` |
| `v26_business_websites.brand_id` | Nullable Column | Composite FK `(brand_id, org_id)` to `v26_3_org_brands` |
| `v26_nexo_org_connections` CHECK | Widened CHECK | Adds `'nexa'` & `'roar-coffee-v3'`; keeps `live_sync_enabled = false` |

## 4. Compatibility & Safety Guarantees

- **Existing `org_id` UUIDs preserved** — zero row rewrites, zero duplicate AG/ROAR legal entity rows.
- **Website Factory entitlement preserved** — `uq_v26_websites_org_free_plan` (`1 free basic website per org_id`) untouched.
- **Least-privilege ACL (Migration #18 parity)** — `REVOKE ALL` on all 6 new tables; `service_role` gets only `SELECT, INSERT, UPDATE` (`SELECT, INSERT` on audit logs — NO `DELETE`, `TRUNCATE`, `MAINTAIN`, `REFERENCES`, `TRIGGER`).
- **RLS enabled on all 6 new tables** — fail-closed default with explicit `SECURITY DEFINER` helpers (`SET search_path = ''`).
- **Commercial flags untouched** — all 19/19 flags remain `false`.
- **Zero synthetic records** inserted by the migration.

## 5. Supabase Free Resource Impact Assessment

| Resource | Impact | Assessment |
| --- | --- | --- |
| Database storage (500 MB Free limit) | ~0.2–0.5 MB initial schema + indexes | **NEGLIGIBLE** (<0.1% of Free quota) |
| Active connections | Zero extra pools (uses existing server pool) | **NONE** |
| Extra Postgres extensions | **0** new extensions | **NONE** |
| Realtime subscriptions / Edge Functions | **0** new channels or functions | **NONE** |
| Estimated query overhead | Partial/composite B-tree indexes on `(org_id, brand_id, location_id)` | **LOW** |

## 6. Package Files (7 Files)

1. `BIZBOX_V26_3_MIGRATION_19_PROPOSAL.md` (this file)
2. `BIZBOX_V26_3_MIGRATION_19.sql`
3. `BIZBOX_V26_3_MIGRATION_19_DRY_RUN.sql`
4. `BIZBOX_V26_3_MIGRATION_19_POST_CHECK.sql`
5. `BIZBOX_V26_3_MIGRATION_19_ROLLBACK.sql`
6. `BIZBOX_V26_3_PERMISSION_MATRIX.md`
7. `BIZBOX_V26_3_MIGRATION_19_SHA256.txt`

## Review status — HOLD (partial hardening only)

The standalone SQL Editor dry-run inlines candidate and post-checks in one transaction and ends with ROLLBACK. A structural PASS is not Migration #19 approval. Run only against an isolated disposable database. On any error, the transaction is aborted and must be rolled back; never commit.

The explicit rollback locks affected tables and refuses any rows (including demo, audit, or scope records), any assigned new column, or new connector records. No destructive override. Prefer a reviewed forward correction once data exists. The connector check changes only the named baseline constraint; other constraints remain intact.

Remaining blockers: role-based authenticated positive/negative RLS tests across business data (including NULL legacy records, shared-brand locations, and backend service-role bypass), role/scope escalation and hierarchy cycles, audit integrity, and production-specific preflight. No production execution or go-live authorization.
