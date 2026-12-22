# BIZBOX V3.0 — Marketplace Operations

## Moderation Pipeline
- Products created or imported in Seller Studio start as `pending_review`.
- Public marketplace views (`/`, `/mall`, `/factory`, `/shopping`, `/clearance`, `/product/:slug`) only display items with `status === 'approved'`.
- Administrators review pending items and onboarding drafts inside **Admin Control Tower (`/admin` → Kiểm duyệt)** and can approve, reject, or archive listings.

## Verification & Sponsored Separation
- **Mall Verification** is governed exclusively by independent authorization documents (`Brand Center /brands`).
- **Advertising Campaigns** (`/ads`) are labeled `SPONSORED` and cannot affect verification badges or seller ratings.

## Rental Conflict Prevention
- `addRentalOrder` checks overlapping date ranges and active non-returned quantities against `availableQty` before permitting a demo reservation.
