# BIZBOX V2.0 — Demo User Guide

BIZBOX V2.0 runs in **DEMO_MODE** with synthetic Vietnamese business data (`VND`, `Asia/Ho_Chi_Minh`, default language Vietnamese with English, Simplified Chinese, and Japanese support). No real payments, escrow, or external database writes occur.

## Key Routes to Explore
- **Home (`/`)**: Universal search with autocomplete and Vietnamese accent-insensitive matching, quick category shortcuts, Mall/Factory/Clearance spotlights, and V2 shortcuts.
- **Mall (`/mall`, `/mall/:brandSlug`)**: Official brand storefronts and independent brand authorization metadata.
- **Factory Direct (`/factory`, `/factory/:supplierSlug`)**: Direct manufacturer pricing tiers, MOQ, OEM/ODM notes, and factory visit request modal.
- **Unified Shopping (`/shopping`, `/category/:slug`, `/product/:slug`)**: Canonical products separated from seller offers so buyers compare landed cost, MOQ, VAT, and warranty fairly.
- **Smart Basket (Cart Drawer)**: Optimize items by lowest cost, fastest delivery, fewest suppliers, official only, or best warranty with optional budget cap and honest baseline comparison.
- **Services (`/services`, `/services/:slug`)**: 21 enterprise service categories, 9 pricing models, and same-provider multi-service bundle booking.
- **Space (`/space`, `/space/:slug`)**: Office, meeting room, and warehouse listings with schematic district map and Total Occupancy Cost calculator (refundable deposit separated from monthly cost).
- **Rental (`/rental`, `/rental/:slug`)**: Office equipment rental calculator separating recurring fee and refundable deposit.
- **Office Setup Studio (`/setup`)**: Turnkey office setup estimator based on headcount, area, and budget tier.
- **Supply & Group Buy (`/supply`)**: Recurring supply schedules, building group buys, and Smart Reorder recommendations.
- **Free Tools Center (`/tools`)**: 8 interactive client-side calculators (office cost, area, setup budget, rent vs buy, VAT 8%/10%, reorder point, QR code generator, moving checklist).
- **RFQ & Demand (`/rfq`, `/demand`)**: Multi-item RFQ workflow with sealed quotes and anonymized buyer contacts.
- **Partner Center (`/partner`)**: Supplier onboarding, Founding Partner program, and catalog import preview.
- **Business Center (`/business`)**: Multi-branch workspace, QR asset tracker, and Office Digital Twin.
- **AI Intelligence Hub (`/ai`)**: Server-backed AI route with safe deterministic fallback when `AI_ENABLED=false`.
- **Account & Demo Data (`/account`)**: Role switching, adapter capability diagnostics, JSON export/import, and inline-confirmed demo data reset.
- **Super Admin (`/admin`)**: Feature flags (all 8 commercial flags off by default), commission precedence rules, audit logs, and 2027–2031 financial simulation charts.

## Saving & Resetting Demo Data
Demo state is stored in browser `localStorage` under schema version `2` (`bizbox_v2_*`). Visit `/account` to export a JSON backup, import an allowlisted snapshot, or reset demo data safely.
