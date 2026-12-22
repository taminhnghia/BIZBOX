# BIZBOX V2.0 — Commercial Activation Checklist

All 8 commercial production flags default to `false` in `DEMO_MODE`. Do NOT flip any flag to `true` until every prerequisite below is verified.

| Feature Flag | Prerequisites Before Enabling |
|---|---|
| `LIVE_PAYMENTS` | Licensed payment gateway/bank settlement contract, PCI/compliance review, webhook signature verification, refund reconciliation workflow. |
| `REAL_SETTLEMENT` | Automated split-settlement ledger backed by PostgreSQL transactions, dispute/chargeback hold policy, CFO sign-off. |
| `REAL_SUBSCRIPTIONS` | Recurring billing provider, automated tax invoice issuance, proration/cancellation legal policy. |
| `LIVE_INVOICING` | Authorized Vietnamese e-invoice provider (VNPT/MISA/Viettel) credentials, digital signature HSM, tax authority sandbox tests. |
| `LIVE_ECOSYSTEM_SYNC` | Signed partner API contracts, server-side OAuth/API key storage, dead-letter retry queues, monitoring. |
| `REAL_CUSTOMER_DATA` | Supabase/PostgreSQL live DB with RLS active, automated encrypted backups, privacy policy & Vietnamese PDPL compliance. |
| `PUBLIC_COMMERCIAL_LISTINGS` | KYB/business license verification, brand authorization document review, moderation SLA, `VITE_PUBLIC_INDEXING_ENABLED=true`. |
| `LIVE_BROKER_PAYOUTS` | Verified brokerage agreements, commission anti-duplicate checks, withholding tax calculation. |

## Mandatory Infrastructure Upgrades
1. Replace `LocalDemoAdapter` with verified PostgreSQL/Supabase repository implementation using `/supabase/migrations/20261222_bizbox_v2_schema.sql`.
2. Replace in-memory idempotency map in `/api/v1/orders.ts` with a PostgreSQL unique constraint on `orders.idempotency_key`.
3. Enforce server-side session authentication (Supabase Auth / JWT) and RBAC checks on every mutating `/api/v1/*` route.
4. Set `AI_ENABLED=true` and `GEMINI_API_KEY` only after rate limiting and per-tenant quota controls are deployed server-side.
