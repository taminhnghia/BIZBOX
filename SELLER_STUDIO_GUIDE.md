# BIZBOX V3.0 — Seller Studio Guide (`/seller`)

The Seller Studio provides one unified operating workspace for manufacturers, brand owners, distributors, trading companies, retailers, service providers, rental providers, property owners, brokers, and affiliates.

## Capabilities
1. **KPI Dashboard**: Displays GMV, estimated platform fees, pending-review product count, low-stock alerts (`<= 20`), open RFQs, and simulated settlement derived directly from demo records.
2. **9-Step Progressive Onboarding**: Autosaved draft covering registration, company profile, multiple business activities, categories, service areas, verification doc references, storefront setup, catalog step, and review/submission. Paid subscriptions never auto-grant Mall verification.
3. **Canonical Product & Offer Management**:
   - Create canonical products (default status `pending_review` until approved in Admin Control Tower).
   - Attach new seller offers to existing canonical products to prevent duplicate listings.
   - Search, filter by approval status, archive, restore, bulk-update statuses, and export CSV.
4. **CSV & XLSX Catalog Import**:
   - Uses an RFC 4180 CSV parser (quoted fields, embedded commas, UTF-8 BOM, multiline values, Vietnamese text) and SheetJS (`xlsx`).
   - Provides downloadable CSV & XLSX templates, live validation (duplicate SKUs, invalid prices/MOQ/stock), preview, and explicit draft confirmation.
5. **Storefront Builder**: Configure store identity, hours, locations, delivery/warranty policies, promotional banners, live preview, shareable URL (`/supplier/:slug`), QR code, and publication status.
