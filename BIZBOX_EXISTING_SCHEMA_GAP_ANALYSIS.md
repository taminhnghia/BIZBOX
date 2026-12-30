# BIZBOX Existing Schema Gap Analysis (Migrations #1–#18)

Audited directly from `supabase/migrations/*.sql` (18 SQL files, 107 public tables in Production). **ZERO new migrations were created or executed.**

## What Already Exists (Safe to Reuse)
| Capability | Existing Table(s) | Notes |
| --- | --- | --- |
| Legal entity / Org | `public.v14_organizations` | `id UUID PK`, `slug`, `legal_name`, `trading_name`, `tax_id`, `verification_status` |
| Org roles & memberships | `public.v14_roles`, `public.v14_organization_memberships` | 16 roles (`platform`/`organization`/`public`), `UNIQUE (org_id, user_id, role_code)` |
| Brands (legacy) | `public.v11_brands` | Uses `TEXT` PK (`org_id TEXT`), **not** UUID FK to `v14_organizations` |
| Products & inventory | `public.v14_products`, `public.v14_product_variants`, `public.v14_inventory` | Scoped by org only — no `brand_id` or `location_id` |
| Websites & entitlements | `public.v26_business_websites`, `public.v26_website_entitlements` | `uq_v26_websites_org_free_plan` enforces **1 free basic website per `org_id`** |
| NEXO connectors | `public.v26_nexo_org_connections` | CHECK supports 8 IDs (`nexo-one`, `nexo-erp`, `vinaoffice`, `socivi`, `vietsource`, `viecai`, `ntrip`, `nestra`) |

## Gaps Requiring Separate Owner-Approved Additive Migration (#19+)
1. **No `business_groups` table** — multi-company group rollups cannot be persisted in SQL.
2. **No UUID-linked `org_brands` table or `brand_id` FK** on `v14_products`, `v14_orders`, `v14_organization_memberships`, `v26_business_websites` — server-side **brand-level** RLS isolation inside one legal entity (`AG` vs `ROAR Coffee`) cannot be enforced yet.
3. **No `locations` / `branches` / `business_units` / `departments` tables** — cannot persist HQ, branches, stores, warehouses, factories, or dependent-unit tax IDs.
4. **No `location_brand_links` join table** — cannot persist shared multi-brand locations.
5. **No `membership_scopes` table** — cannot enforce multi-location / multi-brand user assignments in Postgres RLS.
6. **No `cost_centers` / `profit_centers` / `stock_transfers` tables** — currently UI/DEMO only.
7. **Website Factory entitlement constraint** — `uq_v26_websites_org_free_plan` allows only 1 free website per `org_id`. Adding a second BIZBOX-hosted brand website requires owner-approved entitlement revision.
8. **NEXO connector CHECK constraint** — missing `'nexa'` and `'roar-coffee-v3'`.

## Recommended Minimal Proposal (Hold Until TIM Approval)
Do **not** touch migrations `#1–#18`. Prepare a single reviewed additive Migration `#19` adding ONLY: `org_groups`, `org_brands` (UUID FK to `v14_organizations`), `org_locations`, `org_location_brands`, `org_membership_scopes`, nullable `brand_id` / `location_id` FKs on existing product/inventory/website tables, RLS policies, and `'nexa'` / `'roar-coffee-v3'` in `v26_nexo_org_connections` CHECK. Run full dry-run + rollback verification before any Production execution.
