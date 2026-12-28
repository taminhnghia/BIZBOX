-- =============================================================================
-- BIZBOX V22.1 — SAFE NON-DESTRUCTIVE ROLLBACK
-- File: supabase/rollbacks/20261229_v22_1_atomic_persistence_and_directory.rollback.sql
--
-- Pre-check row counts BEFORE commenting/uncommenting anything destructive.
-- Default execution ONLY revokes/drops the newly added V22.1 helper RPCs &
-- trigger while preserving ALL data rows inside v14_* and v22_* tables.
-- =============================================================================

-- 1. Pre-check row counts (read-only safety check)
SELECT
  (SELECT COUNT(*) FROM public.v22_import_batches) AS total_batches,
  (SELECT COUNT(*) FROM public.v22_import_rows) AS total_import_rows,
  (SELECT COUNT(*) FROM public.v14_organizations WHERE data_classification = 'SOURCE_CHECKED_PRIVATE') AS private_pilot_orgs,
  (SELECT COUNT(*) FROM public.v14_organizations WHERE data_classification = 'OWNER_APPROVED_REAL') AS owner_approved_orgs;

-- 2. Reversible removal of V22.1 trigger & RPCs (data rows stay intact)
DROP TRIGGER IF EXISTS trg_v22_1_protect_org_governance ON public.v14_organizations;
DROP FUNCTION IF EXISTS public.v22_1_protect_org_governance();
DROP FUNCTION IF EXISTS public.v22_1_review_claim_request(UUID, UUID, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.v22_1_rollback_import_batch(UUID, UUID, TEXT);
DROP FUNCTION IF EXISTS public.v22_1_commit_import_batch(UUID, UUID, TEXT, BOOLEAN);
DROP FUNCTION IF EXISTS public.v22_1_admin_list_orgs(INTEGER, INTEGER);
DROP FUNCTION IF EXISTS public.v22_1_search_public_directory(TEXT, TEXT, TEXT, TEXT, TEXT, BOOLEAN, TEXT, INTEGER, INTEGER);
DROP FUNCTION IF EXISTS public.v22_1_fold_text(TEXT);

-- 3. Column drops are INTENTIONALLY COMMENTED OUT to prevent accidental data loss:
-- ALTER TABLE public.v22_import_batches
--   DROP COLUMN IF EXISTS rollback_note,
--   DROP COLUMN IF EXISTS rolled_back_by,
--   DROP COLUMN IF EXISTS rolled_back_at,
--   DROP COLUMN IF EXISTS review_held_count,
--   DROP COLUMN IF EXISTS skipped_duplicate_count,
--   DROP COLUMN IF EXISTS updated_org_ids,
--   DROP COLUMN IF EXISTS created_org_ids,
--   DROP COLUMN IF EXISTS source_namespace;
-- ALTER TABLE public.v22_provinces
--   DROP COLUMN IF EXISTS source_version,
--   DROP COLUMN IF EXISTS legacy_aliases;
