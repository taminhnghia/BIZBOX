# BIZBOX V4.0 — Release Report

**Version**: `bizbox-platform@4.0.0`
**Mode**: `DEMO_MODE` (all 8 commercial production flags remain `false`, `noindex, nofollow` enabled).

## Summary of V4.0 Upgrades (Phases 21–30)
1. **Bright, White-Dominant Marketplace Homepage (`HomeView.tsx`)**: Photographic hero carousel (pause on hover + Pause/Play button), 6 primary customer action cards, One Request & Near Me highlights, Mall Official spotlight with prepared **ROAR Coffee Roastery** slot, 30-category taxonomy filter, Services/Space/Rental/Setup showcase, Factory Direct & Trading comparisons, Group Buying & Clearance, Journal/Tools, Pricing tabs, Trust cards, and FAQ.
2. **Free Street Map Engine (`BizboxMap.tsx` + `src/lib/geo.ts`)**: Replaced static SVG schematic map with lazy-loaded **Leaflet + OpenStreetMap HTTPS tiles** (no API key/billing). Added custom HTML price/category pins, `ResizeObserver` `invalidateSize()`, tile-error fallback notice, fullscreen toggle, geolocation, bounds sync, and Haversine straight-line radius filtering.
3. **New V4 Routes**: `/near-me` (cross-category map discovery) and `/one-request` (deterministic natural-language requirement parser creating structured DEMO RFQs).
4. **Enhanced Search & Navigation (`NavigationShell.tsx`)**: Location selector, Web Speech API voice search with fallback notice, local heuristic image search modal (zero server upload), and 30-category mega menu.
5. **Photographic Detail Views & Resilience (`DetailViews.tsx`, `ErrorBoundary.tsx`)**: Product gallery with thumbnail strip & fullscreen lightbox, source classification labels, ROAR Coffee readiness notice, embedded OpenStreetMap preview on `SpaceDetailView`, and root `ErrorBoundary` wrapping `<main>`.
6. **V4 Documentation Suite**: Added 10 V4 guides and updated release metadata.

## Known Carry-Over Items
- `xlsx@0.18.5` high advisories remain documented as a pre-production upgrade item (client-side mitigated with 5 MB cap, 500-row cap, `cellFormula: false`, `cellHTML: false`, prototype-safe keys).
- All seeded locations, prices, and imagery are explicitly labeled as illustrative `DEMO_MODE` data.
