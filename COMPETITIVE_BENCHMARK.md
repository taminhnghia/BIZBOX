# BIZBOX V4.0 — Competitive Benchmark & Experience Strategy

| Reference Platform | Primary Strength Studied | BIZBOX V4.0 Adaptation |
| --- | --- | --- |
| Shopee / Shopee Mall | Effortless discovery, clear category entry, official brand storefront separation | Bright white-dominant homepage, 30-category taxonomy, independent Mall verification rule |
| Lazada / Tiki | Clean Vietnamese typography, straightforward checkout clarity, fast filtering | `Be Vietnam Pro` typography, VND tabular pricing, clear delivery/warranty disclosures |
| Alibaba / 1688 | MOQ tiered wholesale pricing, factory direct sourcing, RFQ buyer protection | Factory Direct tiers, sample/OEM flags, contact-protected RFQ & Demand Exchange |
| Amazon Business | Multi-user org accounts, invoice transparency, repeat procurement | Org isolation (`cartsByOrg`), approval threshold (`≥ 20M VND`), Smart Reorder |
| Airbnb / Booking.com | Split list + interactive map synchronization, clear occupancy cost breakdown | `BizboxMap` (Leaflet + OpenStreetMap), map-hover sync, Total Occupancy Cost vs refundable deposit |
| bTaskee / OfficeBox | Quick service booking with transparent SLA & unit pricing | 21-category Services module with 9 pricing modes and inspection notes |
| SAP Ariba | Structured PR → Approval → RFQ → PO → Acceptance lifecycle | Buyer Studio & multi-step Procurement workflow |
| Google Maps | Instant area/radius discovery and clear pin clustering/popups | `/near-me` discovery using free OpenStreetMap tiles + straight-line Haversine radius |

## BIZBOX Differentiation
BIZBOX unifies consumer-friendly shopping, brand Mall storefronts, factory direct sourcing, office services, commercial real estate map search, equipment rental, and office setup planning inside one single repository, identity switcher, and design system.

## Measurable Usability Objectives (Target Benchmarks)
- First-time visitor understands core offer and 6 primary actions within 5 seconds above the fold.
- Universal search reaches products, brands, factories, spaces, services, rentals, and RFQs in 1 keystroke sequence.
- Zero broken images via `SafeImage` local asset registry and zero blank map states via tile-error fallback notices.
