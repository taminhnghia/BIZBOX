# BIZBOX Multi-Location RBAC Permission Matrix

- **Principle**: Least privilege. Supports users assigned to **multiple** locations (`locationIds: string[]`) and **multiple** brands (`brandIds: string[]`).
- **Pure Evaluator**: `evaluateHierarchyAccess()` in `src/lib/enterpriseHierarchyEngine.ts`.

| Role | Scope | Consolidated Report | Manage All Locations | Assigned Location(s) Only | Inventory | Other Brand (Blocked) | Other Legal Entity (Blocked) |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `group_admin` | Group / LE | ALLOW | ALLOW | ALLOW | ALLOW | Within own LE | **DENY** |
| `legal_entity_owner` | Legal Entity | ALLOW | ALLOW | ALLOW | ALLOW | Within own LE | **DENY** |
| `org_admin` | Organization | DENY | ALLOW | ALLOW | DENY | Within own LE | **DENY** |
| `brand_admin` | Brand(s) | DENY | DENY | Read | DENY | **DENY** | **DENY** |
| `brand_content_manager` | Brand(s) | DENY | DENY | Content only | DENY | **DENY** | **DENY** |
| `regional_manager` | Region / Locs | DENY | DENY | ALLOW | DENY | **DENY** | **DENY** |
| `branch_manager` | Branch(es) | DENY | DENY | ALLOW | DENY | **DENY** | **DENY** |
| `store_manager` | Store(s) | DENY | DENY | ALLOW | DENY | **DENY** | **DENY** |
| `warehouse_manager` | Warehouse(s) | DENY | DENY | Read | ALLOW | **DENY** | **DENY** |
| `department_manager` | Dept / Loc | DENY | DENY | CRM / RFQ | DENY | **DENY** | **DENY** |
| `sales_manager` | Brand / Loc | DENY | DENY | CRM / RFQ | DENY | **DENY** | **DENY** |
| `procurement_manager` | Organization | DENY | Read | RFQ / PO | DENY | Within own LE | **DENY** |
| `accountant` | Organization | ALLOW | Read | Read | DENY | Read only | **DENY** |
| `staff` | Assigned | DENY | DENY | Read only | DENY | **DENY** | **DENY** |
