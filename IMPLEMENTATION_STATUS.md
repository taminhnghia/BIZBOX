# BIZBOX V2.0 — Implementation Status

## Completed in V2.0 (Phases 07–12)
- History API URL routing across all 33+ paths with dynamic metadata, breadcrumbs, and 404 page.
- Vercel serverless API parity (`/api/v1/health`, `/api/v1/integrations/status`, `/api/v1/orders`, `/api/v1/ai/assist`, `/api/[...path].ts`) sharing `/api/_shared/*` with `server.ts`.
- Honest `LocalDemoAdapter` v2 with `v1` migration, export/import/reset, and explicit non-connected diagnostics.
- Server-side authoritative pricing validation on `POST /api/v1/orders`.
- Configurable server-only AI service defaulting safely to deterministic fallback (`AI_ENABLED=false`).
- Universal search autocomplete with Vietnamese normalization and search history.
- Smart Basket Optimizer tab inside Cart Drawer.
- Dedicated shareable detail pages and storefronts (`DetailViews.tsx`), Free Tools Center (`ToolsCenterView.tsx`), Supply/Pricing/Account/Orders/Bookings/Favorites/Messages/Help/Journal/Legal/NotFound (`SecondaryViews.tsx`).
- Route-level `React.lazy()` code splitting in `src/App.tsx` and vendor chunking in `vite.config.ts`.
- Demo SEO protection (`public/robots.txt`, dynamic `noindex, nofollow` unless enabled).
- Automated smoke test script (`scripts/smoke-test.mjs`).

## Not Active (By Design in DEMO_MODE)
- Live PostgreSQL/Supabase persistence, real authentication/RBAC sessions, live payments/settlement/escrow, e-invoicing, external ERP sync, and live public indexing.
