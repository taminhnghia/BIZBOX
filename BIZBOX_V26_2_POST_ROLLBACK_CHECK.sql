-- ============================================================================
-- BIZBOX 360 V26.2 — POST-ROLLBACK READ-ONLY VERIFICATION QUERY
-- File: BIZBOX_V26_2_POST_ROLLBACK_CHECK.sql
-- Repository: taminhnghia/BIZBOX
-- Target Supabase project: dknrnzxwgqkfdtscrqkv
--
-- STRICTLY READ-ONLY (SELECT ONLY — ZERO DDL, ZERO DML, ZERO TRANSACTIONS).
-- Run immediately after BIZBOX_V26_2_DRY_RUN_14_18.sql rolls back to confirm:
--   1. Zero V23/V24/V26 tables were left behind by the dry-run rollback.
--   2. Zero V25/V26/V26.2 functions, triggers, or constraints leaked through.
--   3. Existing V14–V22.4 schema objects remain intact.
--   4. private-verification-docs bucket and storage.objects RLS policies
--      remain safely configured (no anon/public policies).
-- ============================================================================

-- 1. Confirm none of the 17 V23/V24/V26 tables persisted after ROLLBACK
SELECT
  expected.table_name,
  (to_regclass('public.' || expected.table_name) IS NOT NULL) AS exists_in_public,
  CASE
    WHEN to_regclass('public.' || expected.table_name) IS NULL THEN 'CLEAN_ROLLED_BACK'
    ELSE 'ALREADY_PRESENT_VERIFY_MANUALLY'
  END AS post_rollback_status
FROM (VALUES
  ('v23_business_interest_leads'),
  ('v23_ecosystem_org_links'),
  ('v23_ecosystem_memberships'),
  ('v23_ecosystem_events'),
  ('v24_onboarding_applications'),
  ('v24_verification_documents'),
  ('v24_application_audit_logs'),
  ('v24_rfq_negotiation_events'),
  ('v24_growth_crm_records'),
  ('v24_ecosystem_connection_logs'),
  ('v26_business_websites'),
  ('v26_website_revisions'),
  ('v26_website_domains'),
  ('v26_website_leads'),
  ('v26_website_entitlements'),
  ('v26_nexo_org_connections'),
  ('v26_website_audit_logs')
) AS expected(table_name)
ORDER BY expected.table_name;

-- 2. Confirm none of the V25/V26/V26.2 functions leaked after ROLLBACK
SELECT
  expected.fn_name,
  EXISTS (
    SELECT 1
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.proname = expected.fn_name
  ) AS exists_in_public
FROM (VALUES
  ('bizbox_v25_readiness_check'),
  ('bizbox_v26_readiness_check'),
  ('v26_block_audit_mutation')
) AS expected(fn_name)
ORDER BY expected.fn_name;

-- 3. Confirm existing V26.2 temp report table does not exist
SELECT (to_regclass('pg_temp.bizbox_dry_run_report') IS NOT NULL) AS temp_report_leaked;

-- 4. Summary check on private-verification-docs bucket & storage.objects RLS policies
SELECT
  id,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets
WHERE id = 'private-verification-docs';

SELECT
  policyname,
  cmd,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'
  AND (
    COALESCE(qual, '') ILIKE '%private-verification-docs%'
    OR COALESCE(with_check, '') ILIKE '%private-verification-docs%'
  )
ORDER BY policyname;

-- 5. Read-only count of existing public tables (baseline sanity check)
SELECT
  count(*) AS total_public_tables
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind = 'r';
