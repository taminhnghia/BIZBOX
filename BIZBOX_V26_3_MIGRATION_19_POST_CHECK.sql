-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 Post-Check Validation Script v2 (READ-ONLY)
-- Standalone Supabase SQL Editor compatible (zero psql include commands).
-- ============================================================================

WITH checks AS (
  SELECT
    1 AS seq, '6_new_tables_exist' AS check_name,
    CASE WHEN (
      SELECT count(*) FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        AND table_name IN (
          'v26_3_business_groups','v26_3_org_brands','v26_3_org_locations',
          'v26_3_location_brands','v26_3_membership_scopes','v26_3_hierarchy_audit_logs'
        )
    ) = 6 THEN 'PASS' ELSE 'FAIL' END AS status,
    'Expected 6 v26_3_* base tables' AS detail

  UNION ALL SELECT
    2, 'rls_enabled_all_6_tables',
    CASE WHEN (
      SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relname LIKE 'v26_3_%' AND c.relrowsecurity = true
    ) = 6 THEN 'PASS' ELSE 'FAIL' END,
    'RLS must be enabled on all 6 new tables'

  UNION ALL SELECT
    3, 'no_excess_service_role_acls',
    CASE WHEN (
      SELECT count(*) FROM information_schema.role_table_grants
      WHERE table_schema = 'public' AND table_name LIKE 'v26_3_%' AND grantee = 'service_role'
        AND privilege_type IN ('DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN')
    ) = 0 THEN 'PASS' ELSE 'FAIL' END,
    'Zero DELETE/TRUNCATE/REFERENCES/TRIGGER/MAINTAIN for service_role'

  UNION ALL SELECT
    4, 'no_anon_or_public_execute_on_helpers',
    CASE WHEN (
      SELECT count(*) FROM information_schema.routine_privileges
      WHERE routine_schema = 'public' AND routine_name LIKE 'v26_3_%'
        AND grantee IN ('PUBLIC','anon') AND privilege_type = 'EXECUTE'
    ) = 0 THEN 'PASS' ELSE 'FAIL' END,
    'Zero PUBLIC/anon EXECUTE on v26_3_* helpers/triggers'

  UNION ALL SELECT
    5, 'no_authenticated_execute_on_triggers',
    CASE WHEN (
      SELECT count(*) FROM information_schema.routine_privileges
      WHERE routine_schema = 'public'
        AND routine_name IN ('v26_3_prevent_location_cycle','v26_3_validate_location_brand_scope','v26_3_enforce_editor_draft')
        AND grantee IN ('PUBLIC','anon','authenticated','service_role')
        AND privilege_type = 'EXECUTE'
    ) = 0 THEN 'PASS' ELSE 'FAIL' END,
    'Trigger functions cannot be called directly via RPC'

  UNION ALL SELECT
    6, 'legacy_permissive_policies_removed',
    CASE WHEN (
      SELECT count(*) FROM pg_policies
      WHERE schemaname = 'public'
        AND policyname IN (
          'v14_products_public_or_tenant','v14_products_tenant_write',
          'v14_variants_select','v14_variants_write','v14_inventory_tenant'
        )
    ) = 0 THEN 'PASS' ELSE 'FAIL' END,
    'Legacy org-wide FOR ALL policies replaced by scoped policies'

  UNION ALL SELECT
    7, 'new_scoped_business_policies_present',
    CASE WHEN (
      SELECT count(*) FROM pg_policies
      WHERE schemaname = 'public'
        AND policyname IN (
          'p_v26_3_products_select','p_v26_3_products_insert','p_v26_3_products_update','p_v26_3_products_delete',
          'p_v26_3_variants_select','p_v26_3_variants_insert','p_v26_3_variants_update','p_v26_3_variants_delete',
          'p_v26_3_inventory_select','p_v26_3_inventory_insert','p_v26_3_inventory_update','p_v26_3_inventory_delete'
        )
    ) = 12 THEN 'PASS' ELSE 'FAIL' END,
    '12 granular policies active across products, variants, and inventory'

  UNION ALL SELECT
    8, 'cycle_and_franchise_guards_present',
    CASE WHEN EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_locations_cycle_guard')
          AND EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_scopes_brand_loc_guard')
          AND EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_v26_3_franchise_isolated')
          AND EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='public.v14_products'::regclass AND tgname='trg_v26_3_editor_draft_guard' AND tgfoid='public.v26_3_enforce_editor_draft()'::regprocedure AND tgenabled IN ('O','A') AND NOT tgisinternal)
    THEN 'PASS' ELSE 'FAIL' END,
    'Recursive cycle, location-brand scope, draft editor triggers and franchise CHECK active'

  UNION ALL SELECT
    9, 'website_factory_entitlement_intact',
    CASE WHEN EXISTS (
      SELECT 1 FROM pg_indexes
      WHERE schemaname = 'public' AND tablename = 'v26_business_websites' AND indexname = 'uq_v26_websites_org_free_plan'
    ) THEN 'PASS' ELSE 'FAIL' END,
    'uq_v26_websites_org_free_plan preserved (1 free basic site per org_id)'

  UNION ALL SELECT
    10, 'nexo_live_sync_locked_false',
    CASE WHEN NOT EXISTS (
      SELECT 1 FROM public.v26_nexo_org_connections WHERE live_sync_enabled = true OR cross_domain_token_sharing = true
    ) THEN 'PASS' ELSE 'FAIL' END,
    'Zero NEXO live sync or cross-domain token sharing rows'
)
SELECT seq, check_name, status, detail FROM checks ORDER BY seq;
