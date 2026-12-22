# Changelog

## V2.0 (Phases 07–12 — Demo First, Commercial Ready)
- Replaced tab-only navigation with full History API URL routing covering 33+ routes, breadcrumbs, dynamic metadata, and a custom 404 view.
- Added Vercel serverless API handlers (`/api/v1/*` and `/api/[...path].ts`) sharing `/api/_shared/*` logic with local `server.ts`.
- Hardened `POST /api/v1/orders` with authoritative server-side pricing, MOQ, stock, VAT, delivery, and commission recalculation.
- Upgraded `LocalDemoAdapter` to schema v2 (`bizbox_v2_*`) with `v1` migration, allowlisted export/import, inline reset confirmation, and honest mode diagnostics.
- Added configurable server-only AI service defaulting safely to deterministic mode (`AI_ENABLED=false`).
- Added Smart Basket Optimizer, Universal Search Autocomplete (Vietnamese accent-insensitive), shareable Product/Brand/Factory/Service/Space/Rental detail pages, Free Tools Center (`/tools`), Supply & Smart Reorder (`/supply`), Pricing, Journal, Help, Legal, and Account Data views.
- Added route-level `React.lazy()` code splitting, Vite `manualChunks` vendor optimization, `robots.txt` / `noindex` demo guard, PostgreSQL migration blueprint (`/supabase/migrations/20261222_bizbox_v2_schema.sql`), and `scripts/smoke-test.mjs`.

## V1.0 (Phases 01–06)
- Initial unified BIZBOX platform foundation, brand design system, localization (`vi`/`en`/`zh`/`ja`), catalog, services, space, rental, setup, RFQ, partner, business center, AI hub, and admin financial planning modules.
