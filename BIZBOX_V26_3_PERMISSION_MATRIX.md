<!-- REVIEW HOLD: target permissions, not a production-readiness claim; see PROPOSAL. -->
# BIZBOX V26.3 – Migration #19 Permission Matrix v2 (READ / WRITE / MANAGE / CONSOLIDATED)

Enforced by **10 dedicated PostgreSQL RLS helpers** (`SECURITY DEFINER`, `SET search_path = ''`, active status checked on membership + scope + brand + location) **AND** mandatory server-side checks on `service_role` endpoints.

| Role / Persona | Brand READ | Brand WRITE | Location READ | Location WRITE | Legacy `NULL` Rows | Manage Scopes | Consolidated Report | Cross-Tenant |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `super_admin` / `platform_admin` (`MFA AAL2`) | All | All | All | All | All | All | All | Platform-audited |
| `legal_entity_owner` / `business_owner` | Own org | Own org | Own org | Own org | **Own org** | **Own org** | **Own org** | **DENY** |
| `finance_consolidated_viewer` (`org` scope) | Own org (RO) | **DENY** | Own org (RO) | **DENY** | Own org (RO) | **DENY** | **Own org (RO)** | **DENY** |
| `brand_manager` (e.g., ROAR) | Assigned `brand_id` | Assigned `brand_id` | Linked locations | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** |
| `brand_editor` (e.g., ROAR) | Assigned `brand_id` | Unapproved draft product only; variant rules HOLD | Linked locations | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** |
| `branch_manager` (unpinned location) | Linked active brands | **DENY** | Assigned `location_id` | Assigned `location_id` | **DENY** | **DENY** | **DENY** | **DENY** |
| `warehouse_operator` / `factory_operator` (pinned `(location_id, brand_id)`) | **ONLY pinned `brand_id`** | **DENY** | Assigned `location_id` | Inventory for pinned `(location_id, brand_id)` ONLY | **DENY** | **DENY** | **DENY** | **DENY** |
| `location_staff` | Linked (or pinned) | **DENY** | Assigned `location_id` | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** |
| `revoked` / `suspended` member | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** |
| `independent_tenant` (other `org_id`) | **DENY AG/ROAR** | **DENY AG/ROAR** | **DENY AG/ROAR** | **DENY AG/ROAR** | **DENY** | Own org only | Own org only | **DENY** |
| `anon` / `PUBLIC` | Approved products only | **DENY** | **DENY** | **DENY** | Approved products only | **DENY** | **DENY** | **DENY** |

## Critical Shared-Location Rule
When `v26_3_membership_scopes.scope_type = 'location'` has `brand_id IS NOT NULL`, trigger `trg_v26_3_scopes_brand_loc_guard` confirms the brand is actively linked via `v26_3_location_brands`, and ALL inventory/product RLS helpers **pin access strictly to that exact `(location_id, brand_id)` pair** — **zero cross-brand leakage** across shared HQs or warehouses.
