# AG & ROAR Coffee Permission Matrix (Organization vs. Brand Scope)

- **Principle**: Least privilege. **Zero** enterprise user receives `super_admin` or `platform_admin` privileges.
- **Boundary Rule**:
  - **AG ↔ ROAR Coffee**: Cross-**brand** boundary inside the **same** legal entity (`le-ag-canonical`).
  - **AG ↔ External Org (`fixture-external-org-999`)**: Cross-**tenant** legal entity boundary (strictly denied for every enterprise role).
- **Enforcement**: Mirror in `src/lib/enterpriseHierarchyEngine.ts` (`evaluateHierarchyAccess`). Must be enforced server-side before production multi-brand write access.

| Role | Scope Level | AG Org Admin | AG Brand Content | ROAR Brand Content | Consolidated Finance | Corporate Website | Cross-Tenant External Org |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| AG Organization Owner (`legal_entity_owner`) | Legal Entity | ALLOW | ALLOW | ALLOW | ALLOW | ALLOW | **DENY** |
| AG Organization Admin (`org_admin`) | Organization | ALLOW | ALLOW | ALLOW | Read only | ALLOW | **DENY** |
| Brand Admin (`brand_admin` — ROAR only) | Brand (`ROAR`) | DENY | **DENY** | ALLOW | DENY | DENY | **DENY** |
| Brand Content Manager (`brand_content_manager` — ROAR only) | Brand (`ROAR`) | DENY | **DENY** | Write preview | DENY | DENY | **DENY** |
| Sales Manager (`sales_manager`) | Brand / Location | DENY | Scope only | Scope only | DENY | DENY | **DENY** |
| Procurement Manager (`procurement_manager`) | Organization | Read | Scope only | Scope only | DENY | DENY | **DENY** |
| Accountant (`accountant`) | Organization | Read | Read | Read | ALLOW | DENY | **DENY** |
| Staff (`staff`) | Brand / Location | DENY | Scope read | Scope read | DENY | DENY | **DENY** |
| Platform Super Admin (`super_admin`) | Platform *(MFA AAL2)* | N/A *(ops only)* | N/A | N/A | Audit | Audit | Audit *(not granted to enterprise users)* |

## Database Gap Warning
In current migrations `#1–#18`, `public.v14_organization_memberships` has **no** `brand_id` column. Brand-level isolation inside one legal entity is verified in the pure engine (`evaluateHierarchyAccess`) today; **server-side DB enforcement requires an owner-approved additive migration** (see `BIZBOX_EXISTING_SCHEMA_GAP_ANALYSIS.md`).
