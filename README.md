# BIZBOX 360 V12.1 — Business Commerce, Data Universe 2.0 & Network Growth

**Business · People · Community.**  
**One Platform. Every Business Need.**

Package: `bizbox-platform@12.1.0` · API: `12.1.0-demo` · Modes: `DEMO_MODE` (default), `CONNECTED_STAGING`, `PRODUCTION_MODE` · Feature Flags: 13 commercial flags (`false` in `DEMO_MODE`) · Map: Leaflet + OpenStreetMap (free, clustering + list fallback, no API key) · Spreadsheets: Hardened zero-dependency RFC 4180 CSV/TSV/JSON (`xlsx@0.18.5` removed).

## Scripts
```bash
npm run dev         # Start Express + Vite dev server on http://localhost:3000
npm run typecheck   # TypeScript typecheck (tsc --noEmit)
npm run build       # Production Vite build with vendor chunking
npm test            # Automated deterministic unit tests (tsx scripts/run-tests.ts)
npm run smoke       # Deployment smoke tests against local/Vercel URL
```

## 6 Primary Navigation Groups (V12.1)
1. **Discover** (`/directory`, `/industries`, `/universe`, `/brands`, `/entrepreneurs`, `/factories`, `/distribution-atlas`, `/geography`, `/atlas`, `/near-me`, `/search`, `/company-onboarding`, `/company-studio`)
2. **Marketplace** (`/shopping`, `/mall`, `/factory`, `/space`, `/services`, `/rental`, `/clearance`, `/setup`)
3. **Trade** (`/commerce`, `/trade`, `/rfq`, `/demand`, `/supply`, `/referrals`, `/exhibitions`, `/solutions-marketplace`, `/matching`)
4. **Network** (`/network-growth`, `/network`, `/clubs`, `/contact-spheres`, `/product-spheres`, `/power-teams`, `/meetings`, `/trust`, `/interlink`)
5. **Events & Community** (`/events`, `/events/calendar`, `/events/map`, `/event-studio`, `/mega-day`, `/community`, `/campaigns`, `/volunteer`, `/contributions`, `/impact-passport`, `/awards`)
6. **Business Workspace** (`/command-center`, `/inbox`, `/approvals`, `/business`, `/buyer`, `/seller`, `/crm`, `/rewards`, `/fund`, `/integrations`, `/entitlements`, `/insights`, `/templates`, `/data-acquisition`, `/admin/data`, `/super-id`, `/readiness`, `/governance`, `/admin`)

## Key Documentation
- **V12.1 (Phases 196–210)**: `V12_1_RELEASE_NOTES.md`, `V12_1_TEST_REPORT.md`, `B2B_COMMERCE_ENGINE.md`, `BUSINESS_NETWORK_ENGINE.md`, `DATA_ACQUISITION_PLAN.md`, `DATA_EXPANSION_REPORT.md`, `PRODUCTION_READINESS.md`, `FEATURE_MATRIX.md`, `KNOWN_LIMITATIONS.md`, `CHANGELOG.md`.
- **V12.0**: `V12_ARCHITECTURE.md`, `V12_MIGRATION_GUIDE.md`, `V12_RELEASE_NOTES.md`, `V12_TEST_REPORT.md`, `supabase/migrations/20261224_bizbox_v12_production.sql`.
- **V11.0**: `V11_ARCHITECTURE.md`, `V11_MIGRATION_GUIDE.md`, `V11_RELEASE_NOTES.md`, `V11_TEST_REPORT.md`, `supabase/migrations/20261223_bizbox_v11_schema.sql`.
- **V10.1**: `V10_1_RELEASE_NOTES.md`, `V10_1_TEST_REPORT.md`, `BUSINESS_DATA_UNIVERSE.md`, `MASTER_DATA_DICTIONARY.md`, `INDUSTRY_CLASSIFICATION.md`, `DATA_SOURCE_REGISTRY.md`, `DATA_IMPORT_GUIDE.md`, `DATA_QUALITY_POLICY.md`, `DATA_PRIVACY_POLICY.md`.
- **V10.0 & Governance**: `V10_RELEASE_NOTES.md`, `V10_ARCHITECTURE.md`, `V10_TEST_REPORT.md`, `UNIFIED_IDENTITY.md`, `DATA_MIGRATION_V10.md`, `WORKFLOW_ENGINE.md`, `INTEGRATION_GATEWAY.md`, `ECOSYSTEM_CONNECTOR_MATRIX.md`, `REVENUE_ENTITLEMENT_MODEL.md`, `SECURITY_REVIEW.md`, `COMMERCIAL_ACTIVATION_CHECKLIST.md`, `IMPLEMENTATION_STATUS.md`.
