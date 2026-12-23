# BIZBOX 360 V12.2 Migration Guide (V12.1.0 → V12.2.0)

## Zero-Credential `DEMO_MODE` Upgrade

No database setup or environment changes are required to run V12.2.0 in default `DEMO_MODE` (including Vercel preview deployments). All 13 commercial feature flags remain `false`.

## Additive Database Migration (`CONNECTED_STAGING` / `PRODUCTION_MODE`)

Migration file: `supabase/migrations/20261225_bizbox_v12_2_ecosystem.sql`

### Prerequisites
- Existing V11/V12/V12.1 migrations applied.
- PostgreSQL 14+ with permission to enable extension `btree_gist` (used for double-booking exclusion constraints).

### What the Migration Adds
1. **`public.v122_commerce_rfqs`** — multi-tenant B2B RFQ records with `org_id` RLS.
2. **`public.v122_acquisition_queue`** — Master Data Universe intake queue with `verification_status` guard.
3. **`public.v122_network_referrals`** — non-MLM referral records with consent flag and `org_id` RLS.
4. **`public.v122_space_bookings`** — Office & Space bookings using `tstzrange` + `EXCLUDE USING gist (space_id WITH =, during WITH &&)` to prevent active overlapping double bookings at the database layer.
5. **`public.v122_trust_reviews`** — Trust 2.0 verified reviews with unique duplicate-review index `(target_profile_id, reviewer_org_id, lower(transaction_ref), dimension)`.
6. **`public.v122_community_events`** — Community Events V2 with `CHECK` constraints enforcing no medical records and no auto cash rewards on blood donation/community programs.
7. **`public.v122_simulated_revenue`** — unique `recognition_key` and non-negative numeric checks (`simulated_only = true`).
8. **`public.v122_simulated_fund_ledgers`** — Maker-Checker `CHECK` constraint (`checker_actor_id IS NULL OR lower(checker_actor_id) <> lower(maker_actor_id)`), `real_payout_enabled = false`.
9. **`public.v122_webhook_receipts`** — idempotency replay log keyed by `(connector_id, event_id)`.

### Application Runtime Wiring
- Server stores call `getV122DomainRepository()` in `api/_shared/durableStores.ts`, which uses parameterized SQL (`$1, $2, ...`) and fails closed with `DATABASE_UNAVAILABLE` outside `DEMO_MODE` until `attachLiveDbExecutor()` is wired during server bootstrap.
- Webhook endpoints must validate raw body signatures via `verifyWebhookSignature()` (`api/_shared/webhookSecurity.ts`) using connector-specific `process.env.*_WEBHOOK_SECRET` values (minimum 16 characters, `±300s` replay window).

### Verification Status
- **Static SQL syntax review:** Complete.
- **Live PostgreSQL execution & RLS test:** **NOT RUN / BLOCKED** (no live DB credentials in sandbox). Run against a staging branch before promoting to production.
