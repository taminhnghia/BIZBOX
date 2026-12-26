# BIZBOX 360 V19.0.0-RC.2 — Business Pilot Plan

## 1. Synthetic Pilot Dataset Inventory (Verified via `npm run test:tools`)
- **Products:** `500` unique records (including office coffee, furniture, stationery, equipment, pantry, services)
- **Businesses / Suppliers:** `206` unique records across `8` explicit supplier classifications (`original_manufacturer`, `brand_owner`, `authorized_distributor`, `wholesale_supplier`, `trading_company`, `importer_exporter`, `service_provider`, `independent_business`)
- **Services:** `174` unique records
- **Office Rental Listings:** `100` unique records
- **Trade Opportunities:** `53` unique records
- **Unified Events & Community:** `30` unique records

## 2. ROAR Coffee Pilot Onboarding Template (Safeguarded)
- **Current Classification:** **`PENDING_VERIFICATION`** | **`mallVerified: false`** | **`assetStatus: 'awaiting_approved_assets'`**
- **Rule:** Do **not** publish ROAR Coffee as a verified merchant or enable real payouts/orders until the brand owner explicitly approves:
  1. Official legal entity details, tax ID, and invoice issuer info.
  2. Approved product photos, SKUs, MOQ, wholesale tiers, and maintenance SLAs.
  3. Authorized representative consent & ContactSphere visibility settings.
  4. Verified bank/PayOS merchant routing (outside demo mode).

## 3. Pilot Rollout Phases
1. **Phase A — Demo Walkthrough (`DEMO_MODE`):** Stakeholder review of all 20 business modules, 18 pillars, 60 tools, and 5 languages using synthetic data.
2. **Phase B — Staging Cohort (`CONNECTED_STAGING`):** Invite 3–5 controlled pilot companies (e.g., coffee supplier, office furniture maker, stationery distributor, workspace operator, SME buyer) to test Auth, RFQ, order totals, and booking conflict guards with zero real money.
3. **Phase C — Limited Commercial Activation (`PRODUCTION_MODE`):** Only after legal review, KYC verification, approved fee schedule (no invented rates in code), and owner approval.
