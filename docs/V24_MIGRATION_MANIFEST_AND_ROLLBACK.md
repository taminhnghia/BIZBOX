# BIZBOX 360 V24.0 — Migration Manifest, Dry-Run, Backup & Rollback Plan

- **Migration file (Migration #15):** `supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql`
- **Target Supabase project (existing):** `dknrnzxwgqkfdtscrqkv`
- **Status:** Prepared for manual review and execution by TIM (NOT auto-applied to Production).

## Tables Created (Additive Only — Zero Drops / Zero Resets)
1. `public.v24_onboarding_applications` — 20 unified forms (`OB01`–`OB20`), `auto_granted_admin = false`, `auto_granted_commercial = false`, RLS enabled, `service_role` SELECT/INSERT/UPDATE only.
2. `public.v24_verification_documents` — Metadata locked to bucket `private-verification-docs`, MIME allowlist (`pdf/png/jpeg/webp`), ≤ 10 MB, no `..` traversal, RLS enabled.
3. `public.v24_application_audit_logs` — Append-only audit log (`SELECT`/`INSERT` only for `service_role`; no `UPDATE`/`DELETE`).
4. `public.v24_rfq_negotiation_events` — Multi-round B2B quote & landed-cost ledger (non-billing), RLS enabled.
5. `public.v24_growth_crm_records` — Org-scoped CRM leads/opportunities/tasks, `live_payout_enabled = false`, RLS enabled.
6. `public.v24_ecosystem_connection_logs` — TIM Ecosystem Connect probe & consent audit log, RLS enabled.

## Backup & Dry-Run Checklist (Before Production Execution)
1. Take a Supabase PostgreSQL snapshot / backup (or export schema & row counts for `v14_*`, `v22_*`, `v23_*`).
2. Run SQL inside a transaction (`BEGIN; ... -- verify table creation & RLS; ROLLBACK;`) in Supabase SQL Editor for dry-run verification.
3. Confirm `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'v24_%';` returns `rowsecurity = true` for all 6 tables.

## Rollback Plan (If Needed After Manual Execution)
Because Migration #15 is purely additive and does not modify any V14–V23 table or row, rollback only requires archiving any new V24 test rows or leaving tables unused while redeploying the previous `a0fd109` Vercel build. Do **not** run `DROP TABLE` on Production if real user onboarding submissions exist.
