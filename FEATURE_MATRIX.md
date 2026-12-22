# BIZBOX V2.0 — Feature Matrix

| Module / Capability | DEMO_MODE Status | Production Flag / Dependency |
|---|---|---|
| URL Routing (33+ routes + 404) | Complete | None |
| Universal Search & History | Complete (client-side Vietnamese normalization) | Search index optional later |
| Canonical Product & Multi-Seller PDP | Complete (`/product/:slug`) | Live PostgreSQL catalog |
| Brand / Factory / Seller Storefronts | Complete (`/mall/:slug`, `/factory/:slug`, `/supplier/:slug`) | KYB verification |
| Smart Basket Optimizer | Complete (5 strategies + budget cap) | Live offer registry |
| Server-Validated Demo Order API | Complete (`POST /api/v1/orders`) | Persistent DB idempotency + `LIVE_PAYMENTS` |
| Services (21 categories, bundle) | Complete (`/services`, `/services/:slug`) | Provider dispatch & SLA backend |
| Space & Cost Calculator | Complete (`/space`, `/space/:slug`) | Maps API + booking DB |
| Equipment Rental Calculator | Complete (`/rental`, `/rental/:slug`) | Deposit ledger (`REAL_SETTLEMENT`) |
| Office Setup Studio | Complete (`/setup`) | None |
| Supply, Group Buy & Smart Reorder | Complete (`/supply`) | Recurring billing (`REAL_SUBSCRIPTIONS`) |
| Free Business Tools Center | Complete (8 calculators at `/tools`) | None |
| RFQ & Demand Marketplace | Complete (`/rfq`, `/demand`) | Real auth/notifications |
| AI Intelligence Hub | Complete (deterministic fallback default) | `AI_ENABLED=true` + server `GEMINI_API_KEY` |
| Super Admin & Feature Flags | Complete (8 flags disabled by default) | Live RBAC + `REAL_CUSTOMER_DATA` |
| Demo Data Diagnostics / Backup | Complete (`/account`, schema v2) | Replace with Supabase Auth/DB |
