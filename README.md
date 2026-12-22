# BIZBOX V4.0 — Premium Intelligent Marketplace Experience

**One Platform. Every Business Need.**  
**Một nền tảng. Mọi nhu cầu doanh nghiệp.**

Package: `bizbox-platform@4.0.0` · Catalog Version: `2026.12.v3` · Demo Schema: `v3` (`bizbox_v3_*`) · Map: Leaflet + OpenStreetMap (free, no API key).

## Scripts
```bash
npm run dev         # Start Express + Vite dev server on http://localhost:3000
npm run typecheck   # TypeScript typecheck (tsc --noEmit)
npm run build       # Production Vite build with vendor chunking
npm test            # Automated deterministic unit tests (tsx scripts/run-tests.ts)
npm run smoke       # Deployment smoke tests against local/Vercel URL
```

## Key V4.0 Additions
- **Redesigned Public Marketplace (`/`)**: Bright, white-dominant photographic hero carousel, 6 primary actions, 30-category taxonomy, One Request & Near Me highlights, and ROAR Coffee prepared partner slot.
- **BIZBOX Near Me (`/near-me`) & Street Map (`SpaceView`)**: Free Leaflet + OpenStreetMap street map engine with custom HTML pins, bounds sync, geolocation, and straight-line Haversine radius filter.
- **BIZBOX One Request (`/one-request`)**: Natural-language business brief parser splitting requests into space, setup, product, rental, and service lines before generating a DEMO RFQ.
- **Universal Multi-Modal Search**: Text autocomplete, Web Speech API voice search (with fallback notice), and client-side heuristic image search modal.

## Workspaces Preserved from V3.0
- **Seller Studio (`/seller`)**, **Buyer & Procurement Studio (`/buyer`)**, **Brand Center (`/brands`)**, **Distribution Marketplace (`/distribution`)**, **Building Marketplace (`/building`)**, **Project Room (`/project-room`)**, **Demand Exchange (`/demand`)**, **Founding Partner (`/founding-partner`)**, **Segment Solutions (`/solutions/:segment`)**, **Affiliate (`/affiliate`)**, **Advertising (`/ads`)**, **Demo Tour (`/demo-tour`)**, and **Admin Control Tower (`/admin`)**.

See `V4_RELEASE_REPORT.md`, `COMPETITIVE_BENCHMARK.md`, `DESIGN_SYSTEM_V4.md`, `REAL_CATALOG_GUIDE.md`, `MEDIA_ASSET_REGISTRY.md`, `IMAGE_RIGHTS_POLICY.md`, `MAP_ENGINE_GUIDE.md`, `CUSTOMER_JOURNEY_V4.md`, `PERFORMANCE_REPORT.md`, and `MOBILE_UX_TEST_REPORT.md`.
