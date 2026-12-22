# BIZBOX V4.0 — Real Catalog & Source Separation Guide

## Source Classification Model (`src/data/catalogV4.ts`)
Every catalog item separates real/reference metadata from illustrative DEMO pricing:
- `real_product_reference`: Official manufacturer spec sheet or model code (when onboarded).
- `verified_manufacturer_data`: Directly confirmed factory capacity/certifications.
- `demo_seller_offer`: Synthetic offer generated for `DEMO_MODE`.
- `reference_price`: Indicative market range clearly labeled as non-binding.
- `pending_verification`: Prepared storefront slot awaiting brand-approved assets (e.g., **ROAR Coffee Roastery**).

## 30-Category Taxonomy
`PRODUCT_CATEGORIES_V4` expands BIZBOX from 25 to 30 categories grouped into `office_core`, `it_infra`, `facility_ops`, `pantry_life`, `factory_industrial`, and `services_setup`.

## Prepared Brand Slot: ROAR Coffee Roastery
Located at `/mall/roar-coffee-roastery`. Flagged honestly as `verificationStatus: 'awaiting_approved_assets'` until authorized brand photography, packaging specs, and wholesale pricing are provided.
