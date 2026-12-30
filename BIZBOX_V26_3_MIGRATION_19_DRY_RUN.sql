-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 Transactional Dry-Run & Security Tests
-- STATUS: REVIEW ONLY — ALWAYS ENDS WITH ROLLBACK (NO PERSISTENT WRITES)
-- Includes cross-tenant, cross-brand, cross-location, and least-privilege tests.
-- ============================================================================

BEGIN;

SET lock_timeout = '5s';
SET statement_timeout = '60s';

-- Apply candidate migration inside transaction
\i BIZBOX_V26_3_MIGRATION_19.sql

SAVEPOINT sp_security_tests;

-- Active negative & positive isolation tests using synthetic UUIDs (rolled back!)
DO $$
DECLARE
  v_org_ag   UUID := '11111111-1111-4111-8111-111111111101';
  v_org_ext  UUID := '22222222-2222-4222-8222-222222222202';
  v_brand_ag UUID;
  v_brand_rc UUID;
  v_loc_hq   UUID;
  v_loc_ext  UUID;
  v_blocked  BOOLEAN;
BEGIN
  INSERT INTO public.v14_organizations (id, slug, legal_name, org_type)
  VALUES
    (v_org_ag,  'dryrun-ag-test',  'CÔNG TY CỔ PHẦN ĐẦU TƯ AG (DRY-RUN)', 'business'),
    (v_org_ext, 'dryrun-ext-test', 'External Test Tenant (DRY-RUN)', 'business');

  INSERT INTO public.v26_3_org_brands (org_id, brand_code, slug, brand_name, brand_type, is_demo)
  VALUES (v_org_ag, 'AG', 'ag', 'AG', 'corporate', true) RETURNING id INTO v_brand_ag;

  INSERT INTO public.v26_3_org_brands (org_id, brand_code, slug, brand_name, brand_type, is_demo)
  VALUES (v_org_ag, 'ROAR', 'roar-coffee', 'ROAR Coffee', 'commercial', true) RETURNING id INTO v_brand_rc;

  INSERT INTO public.v26_3_org_locations (org_id, location_code, location_name, location_type, is_shared_multi_brand, is_demo)
  VALUES (v_org_ag, 'HQ-TEST', 'Shared HQ (DRY-RUN)', 'headquarters', true, true) RETURNING id INTO v_loc_hq;

  INSERT INTO public.v26_3_org_locations (org_id, location_code, location_name, location_type, is_demo)
  VALUES (v_org_ext, 'EXT-HQ', 'External HQ (DRY-RUN)', 'headquarters', true) RETURNING id INTO v_loc_ext;

  -- Positive: Shared multi-brand location serves both AG & ROAR inside SAME org
  INSERT INTO public.v26_3_location_brands (org_id, location_id, brand_id, relationship_role)
  VALUES
    (v_org_ag, v_loc_hq, v_brand_ag, 'primary'),
    (v_org_ag, v_loc_hq, v_brand_rc, 'shared_fulfillment');

  -- Negative 1: Cross-tenant location-brand link MUST fail composite FK
  v_blocked := false;
  BEGIN
    INSERT INTO public.v26_3_location_brands (org_id, location_id, brand_id, relationship_role)
    VALUES (v_org_ag, v_loc_ext, v_brand_rc, 'display_only');
  EXCEPTION WHEN foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'DRY_RUN_FAIL: Cross-tenant location_brands link was NOT blocked!';
  END IF;

  -- Negative 2: Cross-tenant parent_location_id MUST fail composite FK
  v_blocked := false;
  BEGIN
    INSERT INTO public.v26_3_org_locations (org_id, parent_location_id, location_code, location_name, location_type, is_demo)
    VALUES (v_org_ag, v_loc_ext, 'BAD-CHILD', 'Cross-Tenant Child', 'branch', true);
  EXCEPTION WHEN foreign_key_violation THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'DRY_RUN_FAIL: Cross-tenant parent_location_id was NOT blocked!';
  END IF;

  -- Negative 3: Audit log DELETE MUST be blocked by immutable trigger
  INSERT INTO public.v26_3_hierarchy_audit_logs (org_id, actor_role, action, outcome, detail)
  VALUES (v_org_ag, 'dryrun', 'TEST_IMMUTABLE', 'allowed', 'dry-run check');
  v_blocked := false;
  BEGIN
    DELETE FROM public.v26_3_hierarchy_audit_logs WHERE org_id = v_org_ag;
  EXCEPTION WHEN others THEN
    v_blocked := true;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'DRY_RUN_FAIL: Audit log DELETE was NOT blocked!';
  END IF;

  -- Negative 4: service_role must NOT hold DELETE/TRUNCATE/REFERENCES/TRIGGER/MAINTAIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.role_table_grants
    WHERE table_schema = 'public'
      AND table_name LIKE 'v26_3_%'
      AND grantee = 'service_role'
      AND privilege_type IN ('DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN')
  ) THEN
    RAISE EXCEPTION 'DRY_RUN_FAIL: Excess service_role privilege detected on v26_3_* tables!';
  END IF;

  RAISE NOTICE 'DRY_RUN_PASS: Cross-tenant FKs, shared multi-brand link, immutable audit log, and least-privilege ACL verified.';
END $$;

ROLLBACK TO SAVEPOINT sp_security_tests;

-- Run post-check inside same dry-run transaction before final ROLLBACK
\i BIZBOX_V26_3_MIGRATION_19_POST_CHECK.sql

-- Always roll back in dry-run!
ROLLBACK;
