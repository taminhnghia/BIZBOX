# AG Multi-Brand Architecture (`CÔNG TY CỔ PHẦN ĐẦU TƯ AG`)

## Official Hierarchy (TIM Decision)

```text
Legal Entity: CÔNG TY CỔ PHẦN ĐẦU TƯ AG (1 tax_id — PENDING_OWNER_INPUT)
  └── Parent Organization: AG (v14_organizations: 1 canonical row)
        ├── Brand 1: AG (Corporate Brand)
        │     ├── Business Unit: Corporate Advisory & Operations
        │     ├── Storefront: /company/ag-investment
        │     ├── Website Entitlement: 1 free basic website (free_basic_v26, draft/noindex)
        │     └── Consolidated CRM, Procurement, Reporting, NEXO ERP readiness
        └── Brand 2: ROAR Coffee (Commercial Brand owned by AG)
              ├── Business Unit: Roastery & F&B Commerce
              ├── Official Website (Preserved): https://roarcoffee.vn/
              ├── Storefront: /company/roar-coffee
              ├── Catalog Source: ROAR-Coffee-V3 (96 parent / 279 SKUs / 279 valid GS1 EAN-13)
              └── Brand CRM, Distributors, RFQ/Quotation, Brand Reporting
```

## Non-Hardcoded Extensibility
- Implemented via `src/lib/enterpriseHierarchyEngine.ts` using generic `EnterpriseNode`, `HierarchyRelationship`, `LocationMasterRecord`, and `ScopedRoleAssignment`.
- Future brands, subsidiaries, branches, factories, warehouses, showrooms, and franchise partners attach by data configuration — zero hardcoded AG/ROAR branches in core authorization logic.

## Website Factory Entitlement Compliance
- `public.v26_business_websites` enforces `UNIQUE INDEX uq_v26_websites_org_free_plan ON (org_id) WHERE plan_code = 'free_basic_v26'`.
- Therefore, **1 free corporate website entitlement** belongs to **AG** (`le-ag-canonical`).
- **ROAR Coffee** preserves `https://roarcoffee.vn/` and receives a dedicated BIZBOX brand storefront.
- **Entitlement Gap Note**: Provisioning a **second** separate BIZBOX-hosted website specifically for ROAR Coffee under the same `org_id` requires an explicit owner-approved entitlement policy change (`max_websites` / `brand_id` column). It is **NOT** bypassed.
