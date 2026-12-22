# BIZBOX V7.0 — Release Report (DEMO_MODE)

## Release Scope
BIZBOX V7.0 (`bizbox-platform@7.0.0`) extends the verified V1.0–V4.0 baseline into a unified Business Directory, Networking & Trade Ecosystem while keeping `DEMO_MODE` active (zero mandatory paid APIs, all 8 production feature flags `false`, `noindex, nofollow`).

## New Modules & Capabilities
- **Ecosystem State**: Dedicated `src/context/EcosystemContext.tsx` persisted in `localStorage` (`bizbox_v7_ecosystem_v1`), isolated from existing V1–V4 `AppContext`.
- **Directory & Business Atlas** (`/directory`, `/atlas`): Grid, List, Leaflet Map, Interactive SVG Knowledge Graph with provenance filters, Digital Catalogue, and explainable DNA matching.
- **Company Showroom, 8-Step Onboarding & Studio** (`/company/:slug`, `/company-onboarding`, `/company-studio`): Tabs, QR showroom code, locations map, autosaved onboarding draft with completeness score, and duplicate claim handling.
- **Trade Center, Events & Digital Exhibitions** (`/trade`, `/events`, `/exhibitions`): 17 opportunity types, 7-stage lifecycle, creation modal, response tracking, Leaflet event map, and exhibition booths linking to canonical company showrooms.
- **Business Network, Clubs, vCard, Referral Engine, Meetings & Private CRM** (`/network`, `/clubs`, `/cards`, `/referrals`, `/meetings`, `/crm`): RFC 6350 `.vcf` export, phone privacy toggle, consent-gated referrals, duplicate check, single-tier non-MLM settlement calculator with refund slider, QR check-in, private CRM, and performance/academy.
- **Spheres & Power Teams** (`/contact-spheres`, `/product-spheres`, `/power-teams`, `/solutions-marketplace`): 20 Contact Spheres (`CS001`–`CS020`), 16 Product Spheres, 10 Power Teams, and Coordinated Quotation Builder with separate seller invoicing.
- **6-Pillar Navigation & Admin Governance**: Clean 6-pillar desktop navigation dropdowns (`1. Khám phá` through `6. Doanh nghiệp`) and a `Quản trị V7.0` moderation/verification tab in `/admin`.

## Honest Data & Safety Notes
- All seeded records carry explicit `isDemo: true` or provenance labels (`verified | company_declared | suggested | demo`).
- `ROAR Coffee Roastery` stays honestly marked `awaiting_approved_assets` with zero fabricated certifications or claims.
- Paid plans remain strictly independent from verification badges.
