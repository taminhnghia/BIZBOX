-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 Explicit Rollback Script
-- STATUS: REVIEW ONLY — Restores Migrations #1-#18 baseline schema cleanly.
-- Refuses to run if non-demo production rows exist in v26_3_* tables unless
-- explicitly reviewed and overridden by TIM after verified backup.
-- ============================================================================

BEGIN;

SET lock_timeout = '5s';
SET statement_timeout = '60s';

DO $$
DECLARE
  v_real_rows INT := 0;
BEGIN
  IF to_regclass('public.v26_3_org_brands') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_org_brands WHERE is_demo = false' INTO v_real_rows;
    IF v_real_rows > 0 THEN
      RAISE EXCEPTION 'ROLLBACK_ABORT: % non-demo rows exist in v26_3_org_brands. Take backup first.', v_real_rows;
    END IF;
  END IF;
  IF to_regclass('public.v26_3_org_locations') IS NOT NULL THEN
    EXECUTE 'SELECT count(*) FROM public.v26_3_org_locations WHERE is_demo = false' INTO v_real_rows;
    IF v_real_rows > 0 THEN
      RAISE EXCEPTION 'ROLLBACK_ABORT: % non-demo rows exist in v26_3_org_locations. Take backup first.', v_real_rows;
    END IF;
  END IF;
END $$;

-- Drop added composite foreign keys & nullable columns from existing tables
ALTER TABLE public.v26_business_websites DROP CONSTRAINT IF EXISTS fk_v26_websites_brand_same_org;
ALTER TABLE public.v14_inventory         DROP CONSTRAINT IF EXISTS fk_v14_inventory_location_same_org;
ALTER TABLE public.v14_products          DROP CONSTRAINT IF EXISTS fk_v14_products_brand_same_org;

ALTER TABLE public.v26_business_websites DROP COLUMN IF EXISTS brand_id;
ALTER TABLE public.v14_inventory         DROP COLUMN IF EXISTS location_id;
ALTER TABLE public.v14_products          DROP COLUMN IF EXISTS brand_id;
ALTER TABLE public.v14_organizations     DROP COLUMN IF EXISTS business_group_id;

-- Restore original 8-connector CHECK constraint on v26_nexo_org_connections if no new rows exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.v26_nexo_org_connections WHERE connector_id IN ('nexa', 'roar-coffee-v3')
  ) THEN
    ALTER TABLE public.v26_nexo_org_connections DROP CONSTRAINT IF EXISTS chk_v26_3_nexo_connector_id;
    ALTER TABLE public.v26_nexo_org_connections
      ADD CONSTRAINT v26_nexo_org_connections_connector_id_check
      CHECK (connector_id IN (
        'nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra'
      ));
  END IF;
END $$;

-- Drop new tables in reverse dependency order
DROP TABLE IF EXISTS public.v26_3_hierarchy_audit_logs;
DROP TABLE IF EXISTS public.v26_3_membership_scopes;
DROP TABLE IF EXISTS public.v26_3_location_brands;
DROP TABLE IF EXISTS public.v26_3_org_locations;
DROP TABLE IF EXISTS public.v26_3_org_brands;
DROP TABLE IF EXISTS public.v26_3_business_groups;

-- Drop helper constraint on v14_organization_memberships
ALTER TABLE public.v14_organization_memberships DROP CONSTRAINT IF EXISTS uq_v14_memberships_id_org;

-- Drop helper functions
DROP FUNCTION IF EXISTS public.v26_3_has_location_access(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_has_brand_access(UUID, UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_view_consolidated_org(UUID);
DROP FUNCTION IF EXISTS public.v26_3_can_view_org_hierarchy(UUID);

COMMIT;
