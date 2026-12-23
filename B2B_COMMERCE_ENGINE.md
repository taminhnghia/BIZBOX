# BIZBOX 360 V12.1 — B2B Commerce Engine

Source modules:
- Engine: `src/lib/b2bCommerceEngine.ts`
- UI Workspace: `src/modules/B2BCommerceView.tsx` (route `/commerce`)
- API Endpoint: `GET /api/v1/commerce/overview` (`api/v1/commerce/overview.ts` + `server.ts`)

## 12-Stage End-to-End Workflow
`requirement` → `rfq` → `supplier_matching` → `quotation` → `comparison` → `negotiation` → `approval` → `purchase_order` → `delivery` → `acceptance` → `settlement` → `review`.

Guards enforced by `transitionB2BStage()`:
- **Strict transition graph**: Illegal jumps (e.g., `comparison` → `review`) are rejected.
- **Maker-Checker PO approval**: Orders at or above `approvalThresholdVnd` cannot transition to `purchase_order` when `actorId === rfq.createdBy`.
- **Settlement evidence gate**: Moving from `acceptance` to `settlement` requires a non-empty `evidenceRef` (e.g., acceptance minutes / voucher ID).

## 8 Supplier Classifications (`vi`/`en`/`zh`/`ja`)
1. `original_manufacturer`
2. `brand_owner`
3. `authorized_distributor`
4. `wholesale_supplier`
5. `trading_company`
6. `importer_exporter`
7. `service_provider`
8. `independent_business`

## Quotation Versioning & Landed Cost Comparison
- `submitQuotationVersion()` increments `version` per `(rfqId, supplierId)` and marks previous `submitted` quotes as `superseded`.
- `calculateLandedCost()` computes `subtotal`, clamped volume discount (`0–40%`), taxable base, VAT (`0–20%`), delivery fee, `totalLandedCostVnd`, `effectiveUnitLandedVnd`, and `moqSatisfied`.
- `compareQuotationsByLandedCost()` excludes `superseded` / `rejected` quotes and scores active quotes (`60%` cost + `25%` lead time + `15%` warranty − `15` MOQ penalty if unmet).
- Pricing channels supported: `wholesale`, `distributor`, `manufacturer`.

## Tenant Isolation & Zero Fabrication
- `listRfqsForOrg()` ensures buyers only see their own org's RFQs; suppliers see public RFQs or private RFQs where their `orgId` is explicitly listed in `invitedSupplierIds`.
- `buildInitialDemoCommerceState()` derives strictly from canonical `SEED_PRODUCTS` and `SEED_SELLERS` and marks every record `isDemo: true`.
- Outside `DEMO_MODE`, `/api/v1/commerce/overview` fails closed with `503 DATABASE_UNAVAILABLE`.
