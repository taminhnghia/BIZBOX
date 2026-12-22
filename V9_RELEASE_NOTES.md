# BIZBOX 360 V9.0.0 — Release Notes

**Positioning**: BIZBOX – Grow Business. Build Trust. Give Back. (`Business · People · Community.`)  
**Package Version**: `bizbox-platform@9.0.0` · **API Health**: `9.0.0-demo` · **State Schema**: `bizbox_v9_360_state` (`v9`)

## What's New in V9.0.0
- **6-Group Unified Navigation (`NavigationShell.tsx`)**: 1. Discover, 2. Marketplace, 3. Trade, 4. Network, 5. Events & Community, 6. Business Workspace.
- **Trust Center (`/trust`, `/trust/appeals`)**: BTI/ETI/CTI/SII methodology, evidence thresholds (`insufficient_evidence` when sample size is low), ROAR Coffee honestly `score: null`, and appeals workflow.
- **Rewards Center (`/rewards`, `/rewards/catalog`)**: Non-transferable DEMO points ledger respecting reversals/expiry and domain-separated achievements with visibility toggles.
- **Fund Center (`/fund`, `/fund/proposals`)**: F01–F08 revenue allocation simulator (excluding seller proceeds, taxes, and refunds), maker-checker proposals, reconciliation, and support programs.
- **Canonical Events Hub (`/events`, `/event/:slug`, `/events/calendar`, `/events/map`, `/event-studio`, `/mega-day`, `/awards`)**: Single Event Engine replacing legacy separate TradeEventsView route, 8-type unique registration with QR check-in, sponsorship marketplace labeled **Sponsored**, Mega Day 2027, safety disclaimers, and non-paid Awards (`isPaidAward: false`).
- **Community Impact Hub (`/community`, `/campaigns`, `/volunteer`, `/contributions`, `/impact-passport`, `/csr-report`)**: 30 templates (`IMP01`–`IMP30`), 15 contribution types (`CON01`–`CON15`), volunteer shift confirmation, 12 proposed 2027 monthly themes, lazy OpenStreetMap map, and voluntary UTF-8 BOM CSV export.
- **Interlink Explorer (`/interlink`)**: Interactive SVG graph + list view with forward/reverse queries and duplicate/consent guards.
- **Admin Governance (`AdminView.tsx`)**: Added V9.0.0 summary counters, `Khôi phục dữ liệu V9` button, and live feature flag count indicator.
- **13 Disabled Commercial Feature Flags (`api/_shared/platformInfo.ts`)**: Preserved all 8 original flags `false` plus `LIVE_DONATIONS`, `LIVE_FUND_DISBURSEMENTS`, `LIVE_REWARD_REDEMPTION`, `LIVE_EVENT_PAYMENTS`, and `PUBLIC_IMPACT_RANKINGS`.

## Preserved from V1–V7
All V1–V4 marketplace, Near Me, One Request, Seller/Buyer/Brand/Building/Project Room workspaces and V7 Directory, Business Atlas, Contact/Product Spheres, Power Teams, Referrals (non-MLM single-tier), Clubs, and Meetings remain intact.

## Commercial Activation Requirements
Before enabling any of the 13 flags in production: attach PostgreSQL/Supabase persistence, real auth/RBAC & server-side maker-checker checks, licensed payment/donation gateways, municipal permits for outdoor/marathon events, medical partner isolation for blood drives, independent audit procedures for CSR/ESG claims, and legal review for reward redemption.
