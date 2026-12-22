# BIZBOX V3.0 — Release Report

**Release:** `bizbox-platform@3.0.0` (DEMO_MODE)  
**Catalog Version:** `2026.12.v3`  
**Demo Schema Version:** `3` (`bizbox_v3_*`)

## Summary of V3.0 Upgrades (Phases 13–20)
- **Data Foundation (Phase 13)**: Dynamic catalog repository with CRUD/archive/restore/bulk actions; `LocalDemoAdapter` v3 with runtime snapshot validation, partial-failure honesty, v1/v2 migration, and IndexedDB helper; SHA-256 request fingerprinting + duplicate `offerId` aggregation on `POST /api/v1/orders`; org-isolated carts/orders/PRs/projects/lists/affiliates.
- **Seller Studio (Phase 14)**: 9-step autosaved onboarding, derived KPI dashboard, canonical product/offer management, RFC 4180 CSV + SheetJS XLSX catalog import with templates, and Storefront Builder with QR preview.
- **Brand & Distribution Centers (Phase 15)**: `/brands` authorization center + counterfeit reporting; `/distribution` partner & OEM opportunity marketplace.
- **Buyer & Procurement Studio (Phase 16)**: `/buyer` workspace, 13-stage PR-to-PO state machine, real CSV/XLSX purchasing list import & matching, and purchasing policies.
- **Building & Project Room (Phase 17)**: `/building` tenant workspace, `/project-room` multi-service project tracker, and rental date-overlap conflict protection.
- **Demand Exchange & Growth (Phase 18–19)**: Dedicated `/demand` marketplace, `/founding-partner`, 9 segment pages (`/solutions/:segment`), `/affiliate` referral center, `/ads` sponsored campaigns (decoupled from verification), and Demo Tour (`/demo-tour`) covering Scenarios A–H.
- **Admin Control Tower (Phase 20)**: Added catalog moderation queue approving Seller Studio drafts into the live marketplace; unified Workspace Switcher in header; expanded unit tests (`npm test`) and smoke tests (`npm run smoke`).

## Commercial Activation Status
All 8 production flags remain `false` by default. No paid infrastructure, live DB, or API keys are required for demonstration.
