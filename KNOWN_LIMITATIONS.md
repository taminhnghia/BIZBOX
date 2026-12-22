# BIZBOX V2.0 — Known Limitations

1. **DEMO_MODE Only**: No live PostgreSQL/Supabase connection, payment gateway, e-invoice issuer, or partner ERP sync is active in this build.
2. **In-Memory Idempotency Cache**: `/api/v1/orders.ts` caches idempotency keys in memory (`Map`). On Vercel serverless deployments, cold starts or parallel instances do not share this cache.
3. **Static Server Offer Registry**: `/api/_shared/catalogPricing.ts` mirrors the 12 demo offers in `src/data/seed.ts`. When migrating to commercial production, both client reads and server pricing must query the same PostgreSQL tables.
4. **Client-Side Demo Persistence**: User-created RFQs, bookings, orders, favorites, and search history persist in browser `localStorage` (`bizbox_v2_*`) and do not sync across devices.
5. **Simulated Auth & Role Switching**: Role switching in `/account` and header controls demonstrates UI perspectives only and does not represent production RBAC enforcement.
6. **AI Hub Defaults Offline**: `AI_ENABLED` defaults to `false` so public demos never require an API key; responses fall back to deterministic parsing until configured server-side.
7. **Schematic Space Map**: The district map in `/space` uses a clean schematic SVG rather than a live Google Maps / Mapbox tile key.
