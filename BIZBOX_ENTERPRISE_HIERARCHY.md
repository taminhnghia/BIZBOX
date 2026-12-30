# BIZBOX Enterprise Multi-Brand, Multi-Branch & Multi-Location Hierarchy

- **Engine**: `src/lib/enterpriseHierarchyEngine.ts` (pure, framework-agnostic, zero hardcoded customer limits)
- **UI Integration**: `src/components/workspace/EnterpriseHierarchyPanel.tsx` (embedded in `CustomerZeroWorkspaceView.tsx` tab `Đa thương hiệu & Địa điểm`, 5 locales `vi/en/zh/ja/ko`)
- **Database Changes**: **NONE** (`0` new migrations; migrations `#1–#18` strictly untouched)

## Supported Node Types (15)
`business_group`, `legal_entity`, `subsidiary`, `brand`, `business_unit`, `headquarters`, `branch`, `representative_office`, `business_location`, `retail_store`, `factory`, `warehouse`, `showroom`, `distribution_center`, `franchise_partner`.

## Flexible Non-Rigid Relationship Graph
Unlike a rigid single-parent tree, every node distinguishes:
1. **Legal Ownership** (`legal_ownership`): Ties node to the owning `legalEntityId` for invoicing & tax reporting.
2. **Operational Hierarchy** (`operational_parent`): Connects branches, stores, warehouses, and departments to their operating unit.
3. **Brand Relationship** (`brand_operated_by` / `shared_location_serves_brand`): Allows a single location (e.g., HQ or shared warehouse) to serve **multiple brands** (`associatedBrandIds: string[]`).
4. **Independent Business Partner** (`independent_partner`): Supports franchise partners without merging tax/legal ownership.

## Enterprise Context Switcher Contract
```text
Business Group → Legal Entity → Brand → Operating Unit → Location
```
- Serialized cleanly via `serializeEnterpriseContext()` (`?group=&entity=&brand=&unit=&loc=&view=consolidated|scoped`).
- Frontend filtering is UX only — **every scope MUST be validated server-side**.

## Website Factory & Storefront Mapping
- Shared BIZBOX infrastructure (never 1 Vercel project per branch).
- Zero paid map API requirement.
- Preserves existing entitlement: `1 free basic website per legal entity` (`uq_v26_websites_org_free_plan`).
- No auto-publishing or automatic domain activation.
