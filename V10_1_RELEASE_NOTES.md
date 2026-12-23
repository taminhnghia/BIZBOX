# BIZBOX 360 V10.1 — Release Notes

**Release**: `bizbox-platform@10.1.0` · **API**: `10.1.0-demo` · **Mode**: Zero-credential Vercel `DEMO_MODE` (all 13 commercial feature flags `false`).

## Highlights (Phases 121–140)
- **Business Data Universe (`/universe`)**: Unified 40 master data domains (`MD01`–`MD40`) mapped directly onto canonical BIZBOX repositories with provenance classifications.
- **Industry Atlas (`/industries`, `/industry/:slug[/companies|products|services|brands|supply-chain]`)**: 40 multilingual sectors (`vi`/`en`/`zh`/`ja`), 320 subcategories, honest VSIC notes, and live cross-entity lookups.
- **Brand Encyclopedia (`/brands`, `/brands/by-industry`, `/brands/by-origin`, `/brand/:slug`)**: Searchable brand encyclopedia preserving `BrandCenterView` at `/brand-center`; `ROAR Coffee Roastery` remains honestly `PENDING_VERIFICATION` / `mallVerified: false`.
- **Ecosystem Atlas Directories**: Voluntary consent-gated `/entrepreneurs`, `/factories`, `/distribution-atlas`, `/geography` (Leaflet + OSM area-level hubs with historical aliases), and paginated `/templates` (50 Contact Spheres, 100 Product Spheres, 30 Power Teams, 30 Supply Chains, 100 Trade Opportunity Templates, 100 Event & Community Templates).
- **Admin Data Studio (`/admin/data[/import|quality|sources|review]`)**: Downloadable UTF-8 BOM formula-safe CSV templates, 500-row prototype-safe bulk validation (duplicate check, `consent_confirmed=true` for `MD05`, `source_url` for `mall_verified=true` in `MD06`), honest shortfall dashboard, and Media Provenance Registry.
- **Business Data Intelligence (`/insights[/industries|geography|products|supply-chains]`)**: Interactive Recharts bar charts (no gradients) showing actual BIZBOX coverage and open Power Team role gaps — clearly disclaimed as internal coverage, not national market statistics.
- **Home Discovery & Navigation**: Added Industry Atlas & Data Universe preview to `HomeView`, updated 6-pillar dropdowns, mega menu, and mobile drawer.
- **Full Backward Compatibility**: Preserves all Phases 01–120 routes, API endpoints, workflows, and identity isolation.
