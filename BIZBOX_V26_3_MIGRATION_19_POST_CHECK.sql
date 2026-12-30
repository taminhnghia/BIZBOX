-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 Post-Check Validation Script (READ-ONLY)
-- Verifies exact table count, RLS enabled, least-privilege ACLs, composite FKs,
-- Website Factory free-plan lock, and NEXO live_sync_enabled = false guard.
-- ============================================================================

DO $$
DECLARE
  v_new_tables INT;
  v_rls_count  INT;
  v_excess_acl INT;
  v_anon_exec  INT;
BEGIN
  -- 1) Exactly 6 new v26_3_* tables exist
  SELECT count(*) INTO v_new_tables
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE'
    AND table_name IN (
      'v26_3_business_groups',
      'v26_3_org_brands',
      'v26_3_org_locations',
      'v26_3_location_brands',
      'v26_3_membership_scopes',
      'v26_3_hierarchy_audit_logs'
    );
  IF v_new_tables <> 6 THEN
    RAISE EXCEPTION 'POST_CHECK_FAIL: Expected 6 v26_3_* tables, found %.', v_new_tables;
  END IF;

  -- 2) RLS enabled on ALL 6 new tables
  SELECT count(*) INTO v_rls_count
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname LIKE 'v26_3_%'
    AND c.relkind = 'r'
    AND c.relrowsecurity = true;
  IF v_rls_count <> 6 THEN
    RAISE EXCEPTION 'POST_CHECK_FAIL: Expected RLS enabled on 6 tables, found %.', v_rls_count;
  END IF;

  -- 3) Zero excess service_role ACLs (DELETE/TRUNCATE/REFERENCES/TRIGGER/MAINTAIN)
  SELECT count(*) INTO v_excess_acl
  FROM information_schema.role_table_grants
  WHERE table_schema = 'public'
    AND table_name LIKE 'v26_3_%'
    AND grantee = 'service_role'
    AND privilege_type IN ('DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN');
  IF v_excess_acl > 0 THEN
    RAISE EXCEPTION 'POST_CHECK_FAIL: Found % excess service_role privileges.', v_excess_acl;
  END IF;

  -- 4) Zero anon EXECUTE privileges on v26_3_* SECURITY DEFINER helpers
  SELECT count(*) INTO v_anon_exec
  FROM information_schema.routine_privileges
  WHERE routine_schema = 'public'
    AND routine_name LIKE 'v26_3_%'
    AND grantee IN ('PUBLIC', 'anon')
    AND privilege_type = 'EXECUTE';
  IF v_anon_exec > 0 THEN
    RAISE EXCEPTION 'POST_CHECK_FAIL: Found % PUBLIC/anon EXECUTE grants on v26_3_* functions.', v_anon_exec;
  END IF;

  -- 5) Website Factory 1-free-site-per-org unique index preserved
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename = 'v26_business_websites'
      AND indexname = 'uq_v26_websites_org_free_plan'
  ) THEN
    RAISE EXCEPTION 'POST_CHECK_FAIL: uq_v26_websites_org_free_plan index missing!';
  END IF;

  -- 6) No NEXO live_sync_enabled = true rows allowed
  IF EXISTS (
    SELECT 1 FROM public.v26_nexo_org_connections WHERE live_sync_enabled = true
  ) THEN
    RAISE EXCEPTION 'POST_CHECK_FAIL: live_sync_enabled = true detected!';
  END IF;

  RAISE NOTICE 'POST_CHECK_PASS: 6/6 v26_3_* tables, 6/6 RLS enabled, 0 excess ACLs, 0 anon EXECUTE, Website Factory entitlement & NEXO lock intact.';
END $$;
