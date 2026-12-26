# BIZBOX 360 V19.0.0-RC.1 — Module Inventory & Honest Classification

Legend: `FUNCTIONAL` (working end-to-end in code/demo) | `DEMO_ONLY` (synthetic data/simulated ledger) | `INTEGRATION_REQUIRED` (code/adapter ready, awaiting live credentials) | `BLOCKED` | `INCOMPLETE`

| # | Business Module | Primary Route(s) | API Backing | Classification | Notes |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | B2B Marketplace | `/shopping`, `/catalog`, `/seller`, `/buyer` | `POST /api/v1/orders`, `GET /api/v1/catalog/search` | `FUNCTIONAL` / `DEMO_ONLY` | Server-verified pricing, MOQ, stock, idempotency; demo catalog |
| 2 | Original Manufacturers | `/factories`, `/commerce` | `GET /api/v1/commerce/overview` | `FUNCTIONAL` / `DEMO_ONLY` | Explicit `original_manufacturer` classification |
| 3 | Trading Suppliers | `/commerce`, `/directory` | `GET /api/v1/commerce/overview` | `FUNCTIONAL` / `DEMO_ONLY` | Separated from manufacturers (`trading_company`) |
| 4 | Business Directory | `/directory`, `/industries`, `/atlas` | `GET /api/v1/catalog/search` | `FUNCTIONAL` / `DEMO_ONLY` | 206 unique businesses, 40 sectors |
| 5 | Business Profile 360 | `/business-360`, `/business-360/:slug` | Ecosystem meta & seed | `FUNCTIONAL` / `DEMO_ONLY` | Linked with products, offices, QR, events |
| 6 | Business Owner Profile | `/super-id`, `/entrepreneurs` | `GET /api/v1/account/export` | `FUNCTIONAL` / `DEMO_ONLY` | Consent & privacy boundaries |
| 7 | ContactSphere | `/contact-spheres`, `/product-spheres`, `/power-teams` | `GET /api/v1/network/recommendations` | `FUNCTIONAL` / `DEMO_ONLY` | Non-MLM relationship graph |
| 8 | Business Networking | `/network`, `/clubs`, `/referrals`, `/meetings`, `/crm` | `GET /api/v1/network/recommendations` | `FUNCTIONAL` / `DEMO_ONLY` | Explainable 7-factor matching |
| 9 | Industry Groups | `/industries`, `/industry/:slug` | Seed taxonomies (`IND01–IND40`) | `FUNCTIONAL` / `DEMO_ONLY` | 40 sectors × 5 languages |
| 10 | Business Opportunities | `/trade`, `/one-request`, `/demand` | `GET /api/v1/matching` | `FUNCTIONAL` / `DEMO_ONLY` | 53 unique trade opps |
| 11 | Office Rental | `/space`, `/office-space`, `/near-me` | `GET /api/v1/office/overview` | `FUNCTIONAL` / `DEMO_ONLY` | 100 offices, overlap guard, Leaflet map |
| 12 | Office Supplies | `/shopping`, `/services` | `POST /api/v1/orders` | `FUNCTIONAL` / `DEMO_ONLY` | 500 products, 174 services |
| 13 | Procurement / RFQ / Quotes | `/commerce`, `/rfq` | `GET /api/v1/commerce/overview` | `FUNCTIONAL` / `DEMO_ONLY` | 12 stages, Maker-Checker PO, Landed Cost |
| 14 | Orders & Transactions | `/orders` | `POST /api/v1/orders`, `api/v1/payments/payos-link.ts` | `INTEGRATION_REQUIRED` | Demo orders work; live PayOS locked `false` |
| 15 | Business Events & Community | `/events`, `/community`, `/community-events`, `/exhibitions` | `GET /api/v1/events/overview` | `FUNCTIONAL` / `DEMO_ONLY` | 30 unified events, waitlist, QR tag stripped |
| 16 | Trust Index (Org & Owner) | `/trust`, `/trust-v2`, `/trust/appeals` | `GET /api/v1/trust/overview` | `FUNCTIONAL` / `DEMO_ONLY` | 10 dimensions, `paidBoostAllowed: false`, `ROAR` unverified |
| 17 | Rewards & Reserve Fund | `/rewards`, `/fund`, `/revenue-fund` | `GET /api/v1/finance/simulation` | `DEMO_ONLY` | Simulated ledgers only; zero real money/payouts |
| 18 | Business Utilities (60 Tools) | `/tools`, `/tools/:slug` | `GET /api/v1/tools/catalog` | `FUNCTIONAL` | `70/70` independent tests PASS, 5 locales, share privacy |
| 19 | Auth & Account Management | `/login`, `/register`, `/forgot-password`, `/auth/callback` | `GET /api/v1/auth/config` | `INTEGRATION_REQUIRED` | Fails closed outside demo; awaiting Supabase Auth |
| 20 | Integration Control Center | `/integration-control`, `/integrations` | `GET /api/v1/integrations/control`, `POST /api/v1/integrations/test` | `FUNCTIONAL` / `INTEGRATION_REQUIRED` | 25 cards (`v19Status`, `envScope`, zero secrets) |
| 21 | NEXO Ecosystem (9 Connectors) | `/integrations`, `/entitlements` | `GET /api/v1/integrations/contracts` | `INTEGRATION_REQUIRED` | All 9 connectors `DISABLED` / `liveReady: false` |
| 22 | Admin Center (30 Groups) | `/admin-center`, `/admin/data`, `/readiness`, `/governance` | `GET /api/v1/admin/audit`, `/api/v1/readiness` | `FUNCTIONAL` / `DEMO_ONLY` | RBAC enforced server-side outside demo |
| 23 | AI Assistant (Server) | `/ai` | `POST /api/v1/ai/assist` | `INTEGRATION_REQUIRED` | Deterministic 5-language fallback active |
| 24 | VN–Korea International | `/vn-korea`, `/global-directory` | `GET /api/v1/international/vn-korea` | `FUNCTIONAL` / `DEMO_ONLY` | Unverified FX rates return `null` |
