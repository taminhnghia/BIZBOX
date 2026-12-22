# BIZBOX V3.0 — Buyer & Procurement Studio Guide (`/buyer`)

The Buyer & Procurement Studio isolates transactional workspace data per selected organization (`activeOrg.id`) in `DEMO_MODE`.

## Capabilities
1. **Procurement State Machine**: Full workflow tracking from `draft` → `budget_checked` → `pending_approval` → `approved` → `rfq_sent` → `quote_compared` → `negotiating` → `po_issued` → `delivered` → `goods_received` → `accepted` → `invoiced` → `paid_demo` (or `rejected`).
2. **CSV & XLSX Purchasing List Import**: Upload `.csv` or `.xlsx` lists (downloadable XLSX template included). Items are matched against approved catalog offers; unmatched or invalid items are flagged clearly before requiring explicit confirmation to add to cart or generate a sealed RFQ.
3. **Organization-Scoped Overview**: Quick access to org-isolated orders, bookings, rental contracts, viewing appointments, and saved purchase lists.
4. **Purchasing Policies**: Department budgets, approval threshold (`>= 20,000,000 VND`), cost centers, and VAT requirements.
