# BIZBOX V2.0 — Business Workflow Tests

Use this checklist to validate core business flows manually on desktop and mobile viewports after running `scripts/smoke-test.mjs`.

| Workflow | Steps | Expected Outcome |
|---|---|---|
| Shareable PDP & Direct Refresh | Open `/product/ghe-cong-thai-hoc-ergoviet-e9-pro`, refresh browser | Page loads directly with matching title, breadcrumbs, and multi-seller offer comparison table (no 404). |
| Universal Search Autocomplete | Type `ghe cong thai hoc` (no accents) in header search | Matches ergonomic chair, brands, services, and articles; saves query to search history. |
| Smart Basket Optimization | Add 2+ products to cart, open Smart Basket tab, switch priorities | Shows honest baseline total, optimized total, delta, supplier count change, and trade-off notes. |
| Server-Validated Checkout | Submit demo order from Cart Drawer | Client sends only `offerId` + `qty`; server returns recalculated GMV, VAT, delivery, commission, and `requiresApproval` flag (`>= 20,000,000 VND`). |
| Multi-Service Same-Provider Bundle | Select 2 services in `/services` from different providers | Switching provider warns cleanly and starts a fresh bundle for the new provider. |
| Space Cost Calculator | Open `/space/:id`, adjust term/parking | Clearly separates refundable deposit from recurring monthly occupancy cost. |
| Demo Data Export / Reset | Open `/account`, export JSON, test Reset inline confirmation | Downloads valid V2 JSON snapshot; Reset uses inline confirmation (no `window.alert` / `window.confirm`). |
| 404 Handling | Visit `/this-route-does-not-exist` | Renders custom BIZBOX 404 view with safe navigation back to `/`. |
