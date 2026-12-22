# BIZBOX Business & Workplace Super App (V2.0)

**One Platform. Every Business Need.**  
**Một nền tảng. Mọi nhu cầu doanh nghiệp.**

BIZBOX V2.0 is a unified, modular-monolith Business & Workplace Super App designed for Vietnam first (`VND`, `Asia/Ho_Chi_Minh`, default `vi` with `en`/`zh`/`ja` localization) and built for zero-credential Vercel demonstration (`DEMO_MODE`).

## Highlights (V2.0 Upgrade)
- **Real History API URL Routing**: 33+ shareable routes (`/`, `/mall`, `/mall/:brandSlug`, `/factory`, `/factory/:supplierSlug`, `/shopping`, `/category/:slug`, `/product/:slug`, `/supplier/:slug`, `/services`, `/services/:slug`, `/space`, `/space/:slug`, `/rental`, `/rental/:slug`, `/setup`, `/supply`, `/clearance`, `/rfq`, `/demand`, `/partner`, `/business`, `/tools`, `/ai`, `/pricing`, `/account`, `/orders`, `/bookings`, `/favorites`, `/messages`, `/admin`, `/help`, `/journal`, `/legal`, plus custom 404).
- **Vercel Serverless APIs**: Native `/api/v1/*` serverless handlers sharing core logic under `/api/_shared/*`, reused by local `server.ts`. Missing API endpoints return JSON `404` (never SPA HTML).
- **Authoritative Server-Side Pricing**: `POST /api/v1/orders` recalculates unit price, tier discounts, VAT, delivery fees, channel commissions, and approval thresholds server-side from `SERVER_OFFER_REGISTRY`, ignoring client-supplied totals.
- **Honest Storage & AI Modes**: Versioned `bizbox_v2_*` demo storage with migration from `v1`, export/import/reset, honest `DEMO_MODE` / `CONNECTED_MODE` diagnostics, and server-only AI configuration defaulting to deterministic fallback (`AI_ENABLED=false`).
- **New V2 Modules**: Smart Basket Optimizer, Universal Search Autocomplete (Vietnamese accent-insensitive), Product/Brand/Factory/Service/Space/Rental Detail Views, Free Tools Center (`/tools`), Supply & Smart Reorder (`/supply`), Pricing, Journal, Help, Legal, and Account Data Management.

## Local Development
```bash
npm install
npm run dev       # runs tsx server.ts on http://localhost:3000
npm run build     # production Vite build with vendor chunking
node scripts/smoke-test.mjs
```

See `DEMO_USER_GUIDE.md`, `VERCEL_SMOKE_TEST.md`, `SECURITY_REVIEW.md`, and `COMMERCIAL_ACTIVATION_CHECKLIST.md` for details.
