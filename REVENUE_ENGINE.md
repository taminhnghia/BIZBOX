# BIZBOX V3.0 — Revenue Engine (REV01–REV08)

All rates, plans, and projections are configurable **DEMO planning assumptions**. No real billing, escrow, or payouts are enabled.

## Eight Revenue Streams
- **REV01**: Product transaction commissions (default channel rates: Factory `2.0%`, Mall `3.5%`, Trading `5.0%`, Clearance `4.0%`).
- **REV02**: Service, rental, and brokerage commissions (refundable deposits excluded).
- **REV03**: Supplier subscriptions (Free `0đ`, Plus `299,000đ`, Pro `799,000đ`, Enterprise from `1,990,000đ`/month).
- **REV04**: Business subscriptions (Free `0đ`, Business `299,000đ`, Pro `799,000đ`, Enterprise from `2,990,000đ`/month).
- **REV05**: Value-added services.
- **REV06**: Advertising and sponsored placement (`/ads`).
- **REV07**: AI, API, and technology fees.
- **REV08**: Enterprise and white-label solutions.

## Financial Separation
GMV, platform commission revenue, VAT, delivery fees, seller simulated settlement, and refundable deposits are tracked separately in server pricing responses and Admin Control Tower reports.

## V12.2 Extension — Revenue Engine 2.0 (Phases 221–222)
Implemented in `src/lib/revenueFundV2Engine.ts` (`/revenue-fund`, `GET /api/v1/finance/simulation`):
- **10 configurable simulated revenue streams** (`marketplace_commission`, `membership_subscription`, `brand_storefront`, `advertising_sponsorship`, `office_brokerage`, `trade_matching`, `event_sponsorship`, `digital_services`, `bi_subscription`, `logistics_fulfillment`) with pure `vi`/`en`/`zh`/`ja` labels.
- Tracks gross revenue, refunds, net revenue, direct cost, gross margin (`%` & VND), operating cost, contribution margin, and estimated profit (`summarizeSimulatedRevenue()`).
- Prevents duplicate revenue recognition via `recognitionKey` (`DUPLICATE_REVENUE_RECOGNITION`) and rejects negative entries (`NEGATIVE_AMOUNT_INVALID`).
- Every entry and summary is strictly labeled `simulatedOnly: true`.

