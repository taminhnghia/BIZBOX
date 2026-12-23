# BIZBOX 360 V10.1 — Data Source & Media Provenance Registry

All datasets and media files shown in BIZBOX 360 V10.1 are tracked in `/admin/data/sources` via `MEDIA_PROVENANCE_REGISTRY` (`src/data/businessUniverseEntities.ts`) and `MEDIA_ASSET_REGISTRY` (`src/data/mediaRegistry.ts`).

## Source Categories
1. **Original Internal Assets (`OWNER_MANAGED`)**: Local bundled images under `/src/assets/images/` and internal B2B knowledge articles (`kb-01`–`kb-08`).
2. **Public Reference Structures (`PUBLIC_REFERENCE`)**: 40 industry sectors, 320 subcategories, 50/100/30/30/100/100 ecosystem templates, and 10 Vietnam geographic hub/industrial-park nodes with approximate area-level coordinates and historical aliases.
3. **OpenStreetMap Tiles (`PUBLIC_REFERENCE`)**: Live map tiles fetched over HTTPS via Leaflet with standard OSM attribution.
4. **Pending Verification (`PENDING_VERIFICATION`)**:
   - `ROAR Coffee Roastery` — Listed honestly as `awaiting_approved_assets`, `mallVerified: false`, `trust-bti-roar` score `null` until official brand packshots, specs, and wholesale terms are provided.
5. **Demo Seeds (`DEMO`)**: Marketplace catalogs, companies, entrepreneurs, factories, distribution relations, events, trust/rewards/fund records. Clearly disclosed in the UI banner and Data Studio.

## Governance Rules
- No hotlinked external stock images without license metadata.
- No fabricated external citations, verified ratings, customer reviews, or production capacities.
- Every provenance record records: `owner`, `license`, `attribution`, `retrievedDate`, and `restrictions`.
