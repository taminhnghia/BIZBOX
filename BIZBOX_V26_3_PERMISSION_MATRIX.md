# BIZBOX V26.3 – Migration #19 Permission Matrix (Org / Brand / Location RLS)

Enforced **server-side** and at **PostgreSQL RLS** (`v26_3_can_view_org_hierarchy`, `v26_3_can_view_consolidated_org`, `v26_3_has_brand_access`, `v26_3_has_location_access`). Frontend context switching is UX only.

| Role / Persona | Org Scope | Brand Scope | Location Scope | Consolidated AG Reporting | Cross-Brand Write Isolation | Cross-Tenant Access | MFA Requirement |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `super_admin` / `platform_admin` | All (explicit audited) | All | All | Allowed | Audited | Platform-only | **MFA AAL2 REQUIRED** |
| `legal_entity_owner` (AG Owner) | Own `org_id` | All brands in own `org_id` (`AG` + `ROAR`) | All locations in own `org_id` | **Allowed** | Allowed within own `org_id` | **DENY** | Recommended |
| `finance_consolidated_viewer` | Own `org_id` (`scope_type='organization'`) | Read-only all brands in own `org_id` | Read-only all locations in own `org_id` | **Allowed (read-only)** | **DENY** | **DENY** | Recommended |
| `brand_manager` (ROAR Coffee) | Own `org_id` | Assigned `brand_id` only (`ROAR`) | Linked locations via `v26_3_location_brands` | **DENY** | **DENY access to `AG` brand** | **DENY** | Standard |
| `brand_editor` (ROAR Coffee) | Own `org_id` | Assigned `brand_id` draft only | Read linked | **DENY** | **DENY** (no publish!) | **DENY** | Standard |
| `branch_manager` | Own `org_id` | Brands linked to assigned location | Assigned `location_id` only | **DENY** | **DENY unlinked brands** | **DENY** | Standard |
| `location_staff` | Own `org_id` | Read linked brand at assigned location | Assigned `location_id` only | **DENY** | **DENY other locations** | **DENY** | Standard |
| `warehouse_operator` / `factory_operator` | Own `org_id` | Linked brands | Assigned warehouse/factory only | **DENY** | **DENY** | **DENY** | Standard |
| `independent_tenant` (other `org_id`) | Own `org_id` ONLY | Own `org_id` ONLY | Own `org_id` ONLY | Own `org_id` ONLY | **DENY AG & ROAR** | **DENY** | Standard |
| `anon` / `PUBLIC` | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | **DENY** | N/A |

## Least-Privilege ACL Summary (`service_role`)
- `v26_3_business_groups`, `v26_3_org_brands`, `v26_3_org_locations`, `v26_3_location_brands`, `v26_3_membership_scopes`: `SELECT, INSERT, UPDATE` only (**0** `DELETE`, `TRUNCATE`, `MAINTAIN`, `REFERENCES`, `TRIGGER`).
- `v26_3_hierarchy_audit_logs`: `SELECT, INSERT` only (append-only, immutable trigger `v26_block_audit_mutation()`).
