# BIZBOX V22.1 — Database Migration & Rollback Guide

**Target Supabase Project:** `dknrnzxwgqkfdtscrqkv`  
**Important:** Do NOT reset the database, drop existing tables, or run destructive commands.

## Execution Order

1. Confirm V22.0 migration has already been applied:
   - `supabase/migrations/20261228_v22_directory_taxonomy_import_claim.sql`
2. Apply V22.1 additive migration (idempotent, safe to re-run):
   - `supabase/migrations/20261229_v22_1_atomic_persistence_and_directory.sql`
3. Verify schema & RPCs (read-only checks):
   ```sql
   SELECT routine_name, security_type
   FROM information_schema.routines
   WHERE routine_schema = 'public' AND routine_name LIKE 'v22_1_%'
   ORDER BY routine_name;

   SELECT proname, prosecdef
   FROM pg_proc
   WHERE proname IN ('v22_1_commit_import_batch', 'v22_1_rollback_import_batch', 'v22_1_review_claim_request');
   ```
4. Verify least-privilege grants:
   - `anon` and `authenticated` **cannot** execute `v22_1_commit_import_batch`, `v22_1_rollback_import_batch`, `v22_1_admin_list_orgs`, or `v22_1_review_claim_request`.
   - Only `service_role` (server-side API routes) can execute private write RPCs.
   - `v22_1_search_public_directory` reads strictly from `public.v22_public_business_directory`, hiding all `DRAFT_PRIVATE`, `UNCLAIMED`, and masked PII fields.
5. Verify V21.1 Reset Demo safety:
   - All imported pilot orgs carry `is_demo = FALSE` and `data_classification = 'SOURCE_CHECKED_PRIVATE'`. Reset Demo ignores them.

## Safe Rollback

If rollback of V22.1 RPCs/trigger is needed:
- Run `supabase/rollbacks/20261229_v22_1_atomic_persistence_and_directory.rollback.sql`.
- By default it inspects row counts and removes only the V22.1 helper functions and trigger while preserving all table rows.

For rolling back a **single import batch** without touching other records:
- Use the **Rollback lô** button in Admin Data Studio 2.0, or call `public.v22_1_rollback_import_batch(batch_id, actor_id, note)` as `service_role`.
- Claimed (`CLAIMED`) or owner-approved (`OWNER_APPROVED_REAL`) organizations are never deleted by batch rollback.
