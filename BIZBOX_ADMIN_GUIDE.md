# BIZBOX 360 V19.0.0-RC.1 — Administrator Operations Guide

## Core Admin Surfaces
- **Administration Center (`/admin-center`):** Unified overview of all 30 administrative module groups (onboarding, verification, moderation, orders, RFQs, finance simulations, disputes, community, events, audit, security).
- **Integration Control Center (`/integration-control`):** Monitors all 25 integration cards (16 platform + 9 NEXO) with explicit `v19Status` (`NOT_CONFIGURED`, `CONFIGURED_UNVERIFIED`, `CONNECTED`, `DEGRADED`, `FAILED`, `DISABLED`) and `envScope` (`server_only` / `mixed` / `client_public`). Zero secret values ever displayed.
- **Data Studio (`/admin/data`):** Manage imports (hardened CSV/TSV/JSON — `.xlsx` rejected with migration guide), data quality checks, provenance sources (`VERIFIED`, `PENDING_VERIFICATION`, `DEMO`), and Maker-Checker review queues.
- **Release Readiness Console (`/readiness`):** Runtime environment validation, pricing parity audit, and commercial feature flag monitor.
- **Trust & Governance (`/governance`, `/trust-v2`, `/trust/appeals`):** Manage 10-dimension trust scores, review appeals with Maker-Checker sign-off, and inspect audit history.

## Operational Rules
1. Never publish a merchant (e.g., `ROAR Coffee Roastery`) as `VERIFIED` / `mallVerified: true` without documented legal/asset approval.
2. Never represent `trading_company` suppliers as `original_manufacturer`.
3. Never enable `FEATURE_LIVE_PAYMENTS`, real fund disbursements, or real broker payouts until PayOS webhook reconciliation, legal/accounting review, and owner approval complete.
4. Use `GET /api/v1/version` and `GET /api/v1/health` after every deployment to verify version, runtime mode, and disabled commercial flags.
