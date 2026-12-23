# BIZBOX 360 V12.0.0 — Release Notes

## Scope Delivered
- **Production Foundation (Phases 181–185)**: Centralized environment validation (`DEMO_MODE`, `CONNECTED_STAGING`, `PRODUCTION_MODE`), fail-fast production startup checks, zero silent demo fallback outside `DEMO_MODE`, parameterized-SQL durable store contracts, `supabase/migrations/20261224_bizbox_v12_production.sql` with RLS, canonical pricing parity auditor, and live readiness/parity endpoints.
- **Business Super ID & Unified Onboarding (Phases 186–190)**: 11 account types across `vi`/`en`/`zh`/`ja`, live profile completeness tracking, multi-org Maker-Checker approvals for `org_admin`, single-use expiring invitations, explicit boundary between UI demo role preview and authenticated server permissions, consent ledger, portable JSON export, and confirmed deletion request flow.
- **Experience 5.0 Shell Integration (Phases 191–195)**: Added `/super-id` (`SuperIdOnboardingView`) and `/readiness` (`ReadinessConsoleView`), updated `HomeView`, `NavigationShell`, `i18n.ts`, and `router.ts` while preserving all V1–V11 modules and keeping `ROAR Coffee Roastery` as `PENDING_VERIFICATION` / `mallVerified: false`.
- **Prompt Note**: Requirements beyond the heading `PHASE 191–195: BIZBOX EXPERIENCE 5` were truncated in the request; this release covers Phases 181–195 cleanly. Additional phases can be appended incrementally when supplied.

## Safety & Honesty Guarantees
- All 13 commercial feature flags remain `false` by default and locked `false` in `DEMO_MODE`.
- Zero fabricated real companies, products, business owners, certifications, prices, or live transactions.
- Live PostgreSQL persistence and external connectors remain inactive in `DEMO_MODE`.
