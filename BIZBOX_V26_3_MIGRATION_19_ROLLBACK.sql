-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 Safe Rollback Script v2 (REVIEW ONLY)
-- P0 SAFETY CLOSURES:
--   * Checks ALL 6 new tables (INCLUDING audit logs & scope assignments — NEVER
--     ignores is_demo = true silently!).
--   * Checks ALL 4 added nullable columns for ANY non-NULL value.
--   * Aborts immediately (RAISE EXCEPTION) if ANY data would be discarded.
--   * Restores EXACT original legacy RLS policies from Migrations #14 & #19.1.
--   * Restores EXACT original v26_nexo_org_connections connector_id CHECK constraint.
-- ============================================================================

BEGIN;

SET lock_timeout = '5s';
SET statement_timeout = '60s';

-- Prevent concurrent writes racing the loss checks. Missing objects fail closed.
LOCK TABLE public.v14_organizations, public.v14_organization_memberships,
 public.v14_products, public.v14_product_variants, public.v14_inventory,
 public.v26_business_websites, public.v26_nexo_org_connections,
 public.v26_3_business_groups, public.v26_3_org_brands, public.v26_3_org_locations,
 public.v26_3_location_brands, public.v26_3_membership_scopes, public.v26_3_hierarchy_audit_logs
 IN ACCESS EXCLUSIVE MODE;

DO $$
DECLARE
  v_cnt BIGINT;
  v_msg TEXT := '';
BEGIN
  -- Check ALL 6 new tables (zero silent discard of audit logs, scopes, or demo/real rows!)
  IF to_regclass('public.v26_3_business_groups') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_business_groups' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v26_3_business_groups=%s; ', v_cnt); END IF;
  END IF;
  IF to_regclass('public.v26_3_org_brands') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_org_brands' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v26_3_org_brands=%s; ', v_cnt); END IF;
  END IF;
  IF to_regclass('public.v26_3_org_locations') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_org_locations' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v26_3_org_locations=%s; ', v_cnt); END IF;
  END IF;
  IF to_regclass('public.v26_3_location_brands') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_location_brands' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v26_3_location_brands=%s; ', v_cnt); END IF;
  END IF;
  IF to_regclass('public.v26_3_membership_scopes') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_membership_scopes' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v26_3_membership_scopes=%s; ', v_cnt); END IF;
  END IF;
  IF to_regclass('public.v26_3_hierarchy_audit_logs') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_hierarchy_audit_logs' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v26_3_hierarchy_audit_logs=%s; ', v_cnt); END IF;
  END IF;

  -- Check ALL 4 populated added columns
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='v14_organizations' AND column_name='business_group_id') THEN
    EXECUTE 'SELECT count(*) FROM public.v14_organizations WHERE business_group_id IS NOT NULL' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v14_organizations.business_group_id=%s; ', v_cnt); END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='v14_products' AND column_name='brand_id') THEN
    EXECUTE 'SELECT count(*) FROM public.v14_products WHERE brand_id IS NOT NULL' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v14_products.brand_id=%s; ', v_cnt); END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='v14_inventory' AND column_name='location_id') THEN
    EXECUTE 'SELECT count(*) FROM public.v14_inventory WHERE location_id IS NOT NULL' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v14_inventory.location_id=%s; ', v_cnt); END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='v26_business_websites' AND column_name='brand_id') THEN
    EXECUTE 'SELECT count(*) FROM public.v26_business_websites WHERE brand_id IS NOT NULL' INTO v_cnt;
    IF v_cnt > 0 THEN v_msg := v_msg || format('v26_business_websites.brand_id=%s; ', v_cnt); END IF;
  END IF;

  IF v_msg <> '' THEN
    RAISE EXCEPTION 'ROLLBACK_ABORT_DATA_PRESENT: Cannot roll back without data loss. Non-empty objects: % Backup & archive before manual override.', v_msg;
  END IF;
END $$;

-- Remove the review-only product trigger before dropping the added brand column.
DROP TRIGGER IF EXISTS trg_v26_3_editor_draft_guard ON public.v14_products;
DROP FUNCTION IF EXISTS public.v26_3_enforce_editor_draft();
DROP FUNCTION IF EXISTS public.v26_3_editor_draft_only(UUID, UUID);

-- 1) Restore exact original legacy RLS policies from Migrations #14 & #19.1
DROP POLICY IF EXISTS p_v26_3_products_select ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_anon_select ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_insert ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_update ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_delete ON public.v14_products;

CREATE POLICY v14_products_public_or_tenant ON public.v14_products
  FOR SELECT USING (moderation_status = 'approved' OR org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());
CREATE POLICY v14_products_tenant_write ON public.v14_products
  FOR ALL USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS p_v26_3_variants_select ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_anon_select ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_insert ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_update ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_delete ON public.v14_product_variants;

CREATE POLICY v14_variants_select ON public.v14_product_variants
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.v14_products p WHERE p.id = v14_product_variants.product_id AND p.moderation_status = 'approved')
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_variants_write ON public.v14_product_variants
  FOR ALL USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS p_v26_3_inventory_select ON public.v14_inventory;
DROP POLICY IF EXISTS p_v26_3_inventory_insert ON public.v14_inventory;
DROP POLICY IF EXISTS p_v26_3_inventory_update ON public.v14_inventory;
DROP POLICY IF EXISTS p_v26_3_inventory_delete ON public.v14_inventory;

CREATE POLICY v14_inventory_tenant ON public.v14_inventory
  FOR ALL USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 2) Drop added composite FKs & columns
DROP POLICY IF EXISTS p_v26_3_groups_select ON public.v26_3_business_groups;
ALTER TABLE public.v26_business_websites DROP CONSTRAINT IF EXISTS fk_v26_websites_brand_same_org;
ALTER TABLE public.v14_inventory         DROP CONSTRAINT IF EXISTS fk_v14_inventory_location_same_org;
ALTER TABLE public.v14_products          DROP CONSTRAINT IF EXISTS fk_v14_products_brand_same_org;

ALTER TABLE public.v26_business_websites DROP COLUMN IF EXISTS brand_id;
ALTER TABLE public.v14_inventory         DROP COLUMN IF EXISTS location_id;
ALTER TABLE public.v14_products          DROP COLUMN IF EXISTS brand_id;
ALTER TABLE public.v14_organizations     DROP COLUMN IF EXISTS business_group_id;

-- 3) Restore original 8-connector CHECK on v26_nexo_org_connections (abort if new rows exist!)
DO $$
DECLARE
  v_extra INT;
BEGIN
  SELECT count(*) INTO v_extra
  FROM public.v26_nexo_org_connections
  WHERE connector_id IN ('nexa', 'roar-coffee-v3');
  IF v_extra > 0 THEN
    RAISE EXCEPTION 'ROLLBACK_ABORT_DATA_PRESENT: % v26_nexo_org_connections rows use nexa/roar-coffee-v3.', v_extra;
  END IF;
  ALTER TABLE public.v26_nexo_org_connections DROP CONSTRAINT IF EXISTS chk_v26_3_nexo_connector_id;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.v26_nexo_org_connections'::regclass
      AND conname = 'v26_nexo_org_connections_connector_id_check'
  ) THEN
    ALTER TABLE public.v26_nexo_org_connections
      ADD CONSTRAINT v26_nexo_org_connections_connector_id_check
      CHECK (connector_id IN (
        'nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra'
      ));
  END IF;
END $$;

-- 4) Drop new tables in reverse dependency order
DROP TABLE IF EXISTS public.v26_3_hierarchy_audit_logs;
DROP TABLE IF EXISTS public.v26_3_membership_scopes;
DROP TABLE IF EXISTS public.v26_3_location_brands;
DROP TABLE IF EXISTS public.v26_3_org_locations;
DROP TABLE IF EXISTS public.v26_3_org_brands;
DROP TABLE IF EXISTS public.v26_3_business_groups;

-- 5) Drop helper constraint on v14_organization_memberships
ALTER TABLE public.v14_organization_memberships DROP CONSTRAINT IF EXISTS uq_v14_memberships_id_org;

-- 6) Drop ALL new functions (helpers + triggers)
DROP FUNCTION IF EXISTS public.v26_3_can_write_inventory_row(UUID, UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_read_inventory_row(UUID, UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_write_product(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_read_product(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_write_location(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_read_location(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_write_brand(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_read_brand(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_view_consolidated_org(UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_manage_org(UUID);
DROP FUNCTION IF EXISTS public.v26_3_validate_location_brand_scope();
DROP FUNCTION IF EXISTS public.v26_3_prevent_location_cycle();

COMMIT;
