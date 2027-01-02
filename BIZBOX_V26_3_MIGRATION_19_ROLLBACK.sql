-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 Explicit Rollback Script
-- STATUS: REVIEW ONLY — Restores Migrations #1-#18 baseline schema cleanly.
-- Refuses ALL data loss, including demo, audit and scope rows or assigned columns.
-- Requires explicit operator approval and verified backup; no force option.
-- ============================================================================

BEGIN;

SET lock_timeout = '5s';
SET statement_timeout = '60s';

-- Lock all affected tables before checking, preventing concurrent inserts or assignments
-- from racing the guards. Missing objects abort rather than assume a clean installation.
LOCK TABLE public.v14_organizations, public.v14_organization_memberships,
  public.v14_products, public.v14_inventory, public.v26_business_websites,
  public.v26_nexo_org_connections, public.v26_3_business_groups,
  public.v26_3_org_brands, public.v26_3_org_locations, public.v26_3_location_brands,
  public.v26_3_membership_scopes, public.v26_3_hierarchy_audit_logs
  IN ACCESS EXCLUSIVE MODE;

DO $$
DECLARE
  t text;
  populated boolean;
BEGIN
  FOREACH t IN ARRAY ARRAY['v26_3_business_groups','v26_3_org_brands',
    'v26_3_org_locations','v26_3_location_brands','v26_3_membership_scopes',
    'v26_3_hierarchy_audit_logs']
  LOOP
    EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I)', t) INTO populated;
    IF populated THEN
      RAISE EXCEPTION 'ROLLBACK_ABORT: % contains data; preserve records and review a forward correction.', t;
    END IF;
  END LOOP;

  IF EXISTS (SELECT 1 FROM public.v14_organizations WHERE business_group_id IS NOT NULL)
     OR EXISTS (SELECT 1 FROM public.v14_products WHERE brand_id IS NOT NULL)
     OR EXISTS (SELECT 1 FROM public.v14_inventory WHERE location_id IS NOT NULL)
     OR EXISTS (SELECT 1 FROM public.v26_business_websites WHERE brand_id IS NOT NULL)
     OR EXISTS (SELECT 1 FROM public.v26_nexo_org_connections WHERE connector_id IN ('nexa', 'roar-coffee-v3')) THEN
    RAISE EXCEPTION 'ROLLBACK_ABORT: populated Migration #19 columns or newly allowed connectors; preserve data.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.v26_nexo_org_connections'::regclass
                  AND contype = 'c' AND conname = 'chk_v26_3_nexo_connector_id')
     OR EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.v26_nexo_org_connections'::regclass
                  AND conname = 'v26_nexo_org_connections_connector_id_check') THEN
    RAISE EXCEPTION 'ROLLBACK_ABORT: unexpected connector constraint state.';
  END IF;
END $$;

-- Remove the new policy referencing the added organization column first.
DROP POLICY IF EXISTS p_v26_3_groups_select ON public.v26_3_business_groups;

-- Drop added composite foreign keys & nullable columns from existing tables
ALTER TABLE public.v26_business_websites DROP CONSTRAINT IF EXISTS fk_v26_websites_brand_same_org;
ALTER TABLE public.v14_inventory         DROP CONSTRAINT IF EXISTS fk_v14_inventory_location_same_org;
ALTER TABLE public.v14_products          DROP CONSTRAINT IF EXISTS fk_v14_products_brand_same_org;

ALTER TABLE public.v26_business_websites DROP COLUMN IF EXISTS brand_id;
ALTER TABLE public.v14_inventory         DROP COLUMN IF EXISTS location_id;
ALTER TABLE public.v14_products          DROP COLUMN IF EXISTS brand_id;
ALTER TABLE public.v14_organizations     DROP COLUMN IF EXISTS business_group_id;

-- Guards above establish no newly allowed connector rows; restore baseline atomically.
ALTER TABLE public.v26_nexo_org_connections DROP CONSTRAINT chk_v26_3_nexo_connector_id;
ALTER TABLE public.v26_nexo_org_connections
  ADD CONSTRAINT v26_nexo_org_connections_connector_id_check
  CHECK (connector_id IN (
    'nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra'
  ));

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
