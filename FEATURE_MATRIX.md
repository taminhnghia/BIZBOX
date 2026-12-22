# FEATURE_MATRIX.md — Phase 01–06 Coverage

| Module | Status in DEMO_MODE | Notes |
| --- | --- | --- |
| Brand Design System & Tokens | Implemented | Solid `#155EEF`, `#FF7500`, `#101828`, `#F5F7FA`, `#FFFFFF`, zero gradients |
| Localization (`vi`, `en`, `zh`, `ja`) | Implemented | Default `vi`, VND, `Asia/Ho_Chi_Minh` |
| 25 Roles & Multi-Org Switching | Implemented | Demo-only switcher behind feature flag |
| Public Homepage | Implemented | Universal search, 25 categories, Mall, Factory, Services, Space, Rental, Setup, Group Buy, Clearance, Pricing, Trust, FAQ |
| Canonical Product vs Seller Offers | Implemented | Multi-seller comparison modal, MOQ, tier pricing, VAT issuer, warranty |
| BIZBOX Mall / Factory / Trading / Clearance | Implemented | Brand auth doc metadata, OEM/ODM sample & factory visit requests, Grade A/B/C |
| Multi-seller Cart & Parent/Sub-order Split | Implemented | Idempotency key, approval threshold ≥20M VND, commission split |
| BIZBOX Services | Implemented | 21 categories, 9 pricing modes, multi-service single-provider booking |
| BIZBOX Space | Implemented | Schematic district map, Total Occupancy Cost comparison, viewing request |
| BIZBOX Rental | Implemented | Period & deposit calculator (commission excludes deposit) |
| BIZBOX Setup | Implemented | Interactive scaling configurator & RFQ conversion |
| RFQ & Advanced Procurement | Implemented | Open/Invited/Limited/Sealed/Survey, contact masking, TCO table, budget tracking |
| Partner Onboarding & CSV Import | Implemented | Draft saving, mandatory human review before catalog publication |
| Business Center & Digital Twin | Implemented | Branches, QR SVG Asset Registry, Digital Twin insights, Group Buy, Recurring |
| AI Intelligence Hub | Implemented | Server Gemini optional + deterministic demo engine with approval gates |
| Super Admin & 2027–2031 Financials | Implemented | Recharts planning dashboard, editable REV01–08 policies, 9 ecosystem adapters, feature flags, audit log |
| Live Payments / Escrow / Real DB | Gated Off | Behind production-only flags; not executed in DEMO_MODE |
