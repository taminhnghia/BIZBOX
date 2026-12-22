# BIZBOX 360 V9.0.0 — Known Limitations

1. **DEMO_MODE Only (13 Flags Disabled)**: No live PostgreSQL/Supabase connection, payment gateway, donation collection, fund disbursement, reward redemption, event payment, public impact ranking, e-invoice issuer, or partner ERP sync is active in this build.
2. **In-Memory Idempotency Cache**: `/api/v1/orders.ts` caches idempotency keys in memory (`Map`). On Vercel serverless deployments, cold starts or parallel instances do not share this cache.
3. **Static Server Offer Registry**: `/api/_shared/catalogPricing.ts` mirrors the 12 demo offers in `src/data/seed.ts`. When migrating to commercial production, both client reads and server pricing must query the same PostgreSQL tables.
4. **Client-Side Demo Persistence**: Marketplace (`bizbox_v3_*`), Ecosystem (`bizbox_v7_*`), and BIZBOX 360 (`bizbox_v9_360_state`) state persist in browser `localStorage` and do not sync across devices.
5. **Simulated Auth & Role Switching**: Role switching and maker-checker fund approvals in `/account`, `/fund`, and `/admin` demonstrate UX workflows only and do not represent production server RBAC enforcement.
6. **AI Hub & One Request Default Offline**: `AI_ENABLED` defaults to `false`; `/one-request` uses deterministic Vietnamese/English keyword parsing in the browser until server AI is intentionally enabled.
7. **OpenStreetMap Coordinates & Straight-Line Distance**: `BizboxMap` uses real Leaflet + OpenStreetMap HTTPS tiles, but seeded pins represent approximate area-level DEMO coordinates and radius filtering uses Haversine straight-line distance (not turn-by-turn routing).
8. **Heuristic Image Search**: Image search inspects filename/metadata client-side only; zero image upload or commercial visual recognition model is connected.
9. **Prepared Brand Slot (`ROAR Coffee Roastery`)**: Awaits brand-approved packshots, specifications, and wholesale pricing; `trust-bti-roar` honestly reports `score: null` (`insufficient_evidence`).
10. **Non-Audited Voluntary CSR & Demo Events**: Exported CSV reports are voluntary internal summaries (`NOT AUDITED ESG`). Marathon/outdoor routes are DEMO placeholders requiring official permits, and Red Day blood drives strictly exclude medical records and incentives.
11. **Dependency Note (`xlsx@0.18.5`)**: Upgrade or replace SheetJS before accepting untrusted external production spreadsheets (currently mitigated client-side with 5 MB cap, 500-row cap, `cellFormula: false`, `cellHTML: false`, and prototype-safe key filtering).
