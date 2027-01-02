-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 Transactional Dry-Run & Security Tests
-- STATUS: REVIEW ONLY — ALWAYS ENDS WITH ROLLBACK (NO PERSISTENT WRITES)
-- Paste this entire file into Supabase SQL Editor; no psql client commands.
-- Structural checks only; authenticated RLS/business data validation remains HOLD.
-- ============================================================================

BEGIN;

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- Apply candidate migration inside transaction
-- BEGIN INLINE CANDIDATE (keep in sync with review SQL)
-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19: Multi-Brand & Multi-Location Security
-- STATUS: TECHNICAL REVIEW ONLY — DO NOT EXECUTE ON PRODUCTION WITHOUT TIM APPROVAL
-- Baseline: Migrations #1-#18 (107 public tables on Supabase dknrnzxwgqkfdtscrqkv)
-- Expected after apply: 113 public tables (+6 additive tables, 0 dropped)
--
-- SAFETY GUARANTEES:
--   * Idempotent & additive ONLY (zero destructive DDL, zero row deletions)
--   * Preserves all existing v14_organizations UUIDs & v26 website entitlements
--   * Preserves uq_v26_websites_org_free_plan (1 free basic site per org_id)
--   * Preserves live_sync_enabled = false & cross_domain_token_sharing = false
--   * Least-privilege ACL matching Migration #18 (no DELETE/TRUNCATE/MAINTAIN/REFERENCES/TRIGGER)
--   * Strict fail-closed RLS enabled on all 6 new tables
--   * Composite (id, org_id) foreign keys prevent cross-tenant linking
--   * Zero synthetic seed rows inserted
-- ============================================================================

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- ----------------------------------------------------------------------------
-- 0. Preflight Assertions (fail-closed if baseline Migrations #1-#18 missing)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.v14_organizations') IS NULL
     OR to_regclass('public.v14_organization_memberships') IS NULL
     OR to_regclass('public.v14_products') IS NULL
     OR to_regclass('public.v14_inventory') IS NULL
     OR to_regclass('public.v26_business_websites') IS NULL
     OR to_regclass('public.v26_nexo_org_connections') IS NULL
     OR to_regprocedure('public.v26_block_audit_mutation()') IS NULL
     OR to_regprocedure('public.v14_is_platform_admin()') IS NULL
     OR to_regprocedure('public.v14_set_updated_at()') IS NULL THEN
    RAISE EXCEPTION 'MIGRATION_19_PREFLIGHT_FAIL: Required Migrations #1-#18 baseline objects are missing.';
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 1. Optional Business Groups (Multi-Entity Consolidated Rollup)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v26_3_business_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  group_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. UUID-Linked Organization Brands (replaces TEXT-only legacy linkage for RLS)
--    Supports AG (corporate) + ROAR Coffee (commercial) under ONE org_id.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v26_3_org_brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  brand_code TEXT NOT NULL,
  slug TEXT NOT NULL,
  brand_name TEXT NOT NULL,
  brand_type TEXT NOT NULL DEFAULT 'commercial' CHECK (brand_type IN ('corporate', 'commercial', 'sub_brand', 'private_label')),
  legacy_v11_brand_id TEXT NULL,
  official_external_url TEXT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'suspended', 'archived')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, brand_code),
  UNIQUE (org_id, slug),
  UNIQUE (id, org_id)
);

CREATE INDEX IF NOT EXISTS idx_v26_3_org_brands_org_status
  ON public.v26_3_org_brands (org_id, status);

-- ----------------------------------------------------------------------------
-- 3. Operating Locations / Branches / Business Units / Stores / Factories / Warehouses
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v26_3_org_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  parent_location_id UUID NULL,
  location_code TEXT NOT NULL,
  location_name TEXT NOT NULL,
  location_type TEXT NOT NULL CHECK (location_type IN (
    'headquarters',
    'branch',
    'business_unit',
    'representative_office',
    'business_location',
    'retail_store',
    'factory',
    'warehouse',
    'showroom',
    'distribution_center',
    'franchise_partner'
  )),
  dependent_tax_code TEXT NULL,
  country_code CHAR(2) NOT NULL DEFAULT 'VN',
  province_code TEXT NULL,
  address_text TEXT NULL,
  is_shared_multi_brand BOOLEAN NOT NULL DEFAULT false,
  is_independent_partner BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'temporarily_closed', 'archived')),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, location_code),
  UNIQUE (id, org_id),
  CONSTRAINT fk_v26_3_locations_parent_same_org
    FOREIGN KEY (parent_location_id, org_id)
    REFERENCES public.v26_3_org_locations(id, org_id)
    ON DELETE RESTRICT,
  CONSTRAINT chk_v26_3_locations_no_self_parent
    CHECK (parent_location_id IS NULL OR parent_location_id <> id)
);

CREATE INDEX IF NOT EXISTS idx_v26_3_org_locations_org_type_status
  ON public.v26_3_org_locations (org_id, location_type, status);

-- ----------------------------------------------------------------------------
-- 4. Shared Multi-Brand Location Join Table (same-org enforced by composite FKs)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v26_3_location_brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  location_id UUID NOT NULL,
  brand_id UUID NOT NULL,
  relationship_role TEXT NOT NULL DEFAULT 'operated_by'
    CHECK (relationship_role IN ('primary', 'operated_by', 'shared_fulfillment', 'display_only', 'authorized_partner')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (location_id, brand_id),
  CONSTRAINT fk_v26_3_loc_brands_location_same_org
    FOREIGN KEY (location_id, org_id)
    REFERENCES public.v26_3_org_locations(id, org_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_v26_3_loc_brands_brand_same_org
    FOREIGN KEY (brand_id, org_id)
    REFERENCES public.v26_3_org_brands(id, org_id)
    ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_v26_3_location_brands_org_brand
  ON public.v26_3_location_brands (org_id, brand_id) WHERE is_active = true;

-- ----------------------------------------------------------------------------
-- 5. Membership Scope Assignments (Org / Brand / Location Scoped RBAC)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'uq_v14_memberships_id_org'
      AND conrelid = 'public.v14_organization_memberships'::regclass
  ) THEN
    ALTER TABLE public.v14_organization_memberships
      ADD CONSTRAINT uq_v14_memberships_id_org UNIQUE (id, org_id);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.v26_3_membership_scopes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  membership_id UUID NOT NULL,
  scope_type TEXT NOT NULL CHECK (scope_type IN ('organization', 'brand', 'location')),
  brand_id UUID NULL,
  location_id UUID NULL,
  scope_role TEXT NOT NULL CHECK (scope_role IN (
    'legal_entity_owner',
    'org_admin',
    'finance_consolidated_viewer',
    'brand_manager',
    'brand_editor',
    'branch_manager',
    'location_staff',
    'warehouse_operator',
    'factory_operator',
    'auditor_readonly'
  )),
  can_view_consolidated BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'revoked')),
  granted_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_v26_3_scopes_membership_same_org
    FOREIGN KEY (membership_id, org_id)
    REFERENCES public.v14_organization_memberships(id, org_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_v26_3_scopes_brand_same_org
    FOREIGN KEY (brand_id, org_id)
    REFERENCES public.v26_3_org_brands(id, org_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_v26_3_scopes_location_same_org
    FOREIGN KEY (location_id, org_id)
    REFERENCES public.v26_3_org_locations(id, org_id)
    ON DELETE CASCADE,
  CONSTRAINT chk_v26_3_scope_target_consistency CHECK (
    (scope_type = 'organization' AND brand_id IS NULL AND location_id IS NULL)
    OR (scope_type = 'brand' AND brand_id IS NOT NULL AND location_id IS NULL)
    OR (scope_type = 'location' AND location_id IS NOT NULL)
  ),
  CONSTRAINT chk_v26_3_consolidated_org_only CHECK (
    can_view_consolidated = false OR scope_type = 'organization'
  )
);

CREATE INDEX IF NOT EXISTS idx_v26_3_membership_scopes_org_lookup
  ON public.v26_3_membership_scopes (org_id, membership_id, scope_type, status);

CREATE UNIQUE INDEX IF NOT EXISTS uq_v26_3_membership_scope_active
  ON public.v26_3_membership_scopes (
    membership_id,
    scope_type,
    COALESCE(brand_id, '00000000-0000-0000-0000-000000000000'::uuid),
    COALESCE(location_id, '00000000-0000-0000-0000-000000000000'::uuid),
    scope_role
  ) WHERE status = 'active';

-- ----------------------------------------------------------------------------
-- 6. Immutable Hierarchy Audit Log (Append-Only, Zero Raw PII)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v26_3_hierarchy_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  brand_id UUID NULL,
  location_id UUID NULL,
  actor_id UUID NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('allowed', 'denied', 'error')),
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_v26_3_hierarchy_audit_org_created
  ON public.v26_3_hierarchy_audit_logs (org_id, created_at DESC);

-- Triggers: updated_at + immutable audit guard
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_groups_updated_at') THEN
    CREATE TRIGGER trg_v26_3_groups_updated_at BEFORE UPDATE ON public.v26_3_business_groups
      FOR EACH ROW EXECUTE FUNCTION public.v14_set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_brands_updated_at') THEN
    CREATE TRIGGER trg_v26_3_brands_updated_at BEFORE UPDATE ON public.v26_3_org_brands
      FOR EACH ROW EXECUTE FUNCTION public.v14_set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_locations_updated_at') THEN
    CREATE TRIGGER trg_v26_3_locations_updated_at BEFORE UPDATE ON public.v26_3_org_locations
      FOR EACH ROW EXECUTE FUNCTION public.v14_set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_scopes_updated_at') THEN
    CREATE TRIGGER trg_v26_3_scopes_updated_at BEFORE UPDATE ON public.v26_3_membership_scopes
      FOR EACH ROW EXECUTE FUNCTION public.v14_set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_audit_immutable') THEN
    CREATE TRIGGER trg_v26_3_audit_immutable BEFORE UPDATE OR DELETE ON public.v26_3_hierarchy_audit_logs
      FOR EACH ROW EXECUTE FUNCTION public.v26_block_audit_mutation();
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 7. Backward-Compatible Nullable Columns on Existing Tables (ZERO data loss)
-- ----------------------------------------------------------------------------
ALTER TABLE public.v14_organizations
  ADD COLUMN IF NOT EXISTS business_group_id UUID NULL REFERENCES public.v26_3_business_groups(id) ON DELETE SET NULL;

ALTER TABLE public.v14_products
  ADD COLUMN IF NOT EXISTS brand_id UUID NULL;

ALTER TABLE public.v14_inventory
  ADD COLUMN IF NOT EXISTS location_id UUID NULL;

ALTER TABLE public.v26_business_websites
  ADD COLUMN IF NOT EXISTS brand_id UUID NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_v14_products_brand_same_org') THEN
    ALTER TABLE public.v14_products
      ADD CONSTRAINT fk_v14_products_brand_same_org
      FOREIGN KEY (brand_id, org_id) REFERENCES public.v26_3_org_brands(id, org_id) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_v14_inventory_location_same_org') THEN
    ALTER TABLE public.v14_inventory
      ADD CONSTRAINT fk_v14_inventory_location_same_org
      FOREIGN KEY (location_id, org_id) REFERENCES public.v26_3_org_locations(id, org_id) ON DELETE RESTRICT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_v26_websites_brand_same_org') THEN
    ALTER TABLE public.v26_business_websites
      ADD CONSTRAINT fk_v26_websites_brand_same_org
      FOREIGN KEY (brand_id, org_id) REFERENCES public.v26_3_org_brands(id, org_id) ON DELETE RESTRICT;
  END IF;
END $$;

-- Widen v26_nexo_org_connections connector_id CHECK to support 'nexa' and 'roar-coffee-v3'
-- while strictly preserving live_sync_enabled = false and cross_domain_token_sharing = false.
DO $$
DECLARE
  old_exists boolean;
  new_exists boolean;
BEGIN
  SELECT EXISTS (SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.v26_nexo_org_connections'::regclass
      AND contype = 'c' AND conname = 'v26_nexo_org_connections_connector_id_check')
    INTO old_exists;
  SELECT EXISTS (SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.v26_nexo_org_connections'::regclass
      AND contype = 'c' AND conname = 'chk_v26_3_nexo_connector_id')
    INTO new_exists;
  IF old_exists = new_exists THEN
    RAISE EXCEPTION 'MIGRATION_19_PREFLIGHT_FAIL: unexpected connector constraint state.';
  END IF;
  IF old_exists THEN
    ALTER TABLE public.v26_nexo_org_connections DROP CONSTRAINT v26_nexo_org_connections_connector_id_check;
    ALTER TABLE public.v26_nexo_org_connections
      ADD CONSTRAINT chk_v26_3_nexo_connector_id
      CHECK (connector_id IN (
        'nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra','nexa','roar-coffee-v3'
      ));
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 8. Fail-Closed RLS Helper Functions (SECURITY DEFINER, empty search_path)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.v26_3_can_view_org_hierarchy(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.v14_is_platform_admin()
    OR EXISTS (
      SELECT 1
      FROM public.v14_organization_memberships m
      WHERE m.user_id = auth.uid()
        AND m.org_id = p_org_id
        AND m.status = 'active'
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_view_consolidated_org(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.v14_is_platform_admin()
    OR EXISTS (
      SELECT 1
      FROM public.v14_organization_memberships m
      WHERE m.user_id = auth.uid()
        AND m.org_id = p_org_id
        AND m.status = 'active'
        AND m.role_code = 'business_owner'
    )
    OR EXISTS (
      SELECT 1
      FROM public.v26_3_membership_scopes s
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND s.org_id = p_org_id
        AND s.status = 'active'
        AND s.scope_type = 'organization'
        AND s.can_view_consolidated = true
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_has_brand_access(p_org_id UUID, p_brand_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.v26_3_can_view_consolidated_org(p_org_id)
    OR EXISTS (
      SELECT 1
      FROM public.v26_3_membership_scopes s
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND s.org_id = p_org_id
        AND s.status = 'active'
        AND s.scope_type = 'brand'
        AND s.brand_id = p_brand_id
    )
    OR EXISTS (
      SELECT 1
      FROM public.v26_3_membership_scopes s
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      JOIN public.v26_3_location_brands lb ON lb.location_id = s.location_id AND lb.org_id = s.org_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND s.org_id = p_org_id
        AND s.status = 'active'
        AND s.scope_type = 'location'
        AND lb.brand_id = p_brand_id
        AND lb.is_active = true
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_has_location_access(p_org_id UUID, p_location_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.v26_3_can_view_consolidated_org(p_org_id)
    OR EXISTS (
      SELECT 1
      FROM public.v26_3_membership_scopes s
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND s.org_id = p_org_id
        AND s.status = 'active'
        AND s.scope_type = 'location'
        AND s.location_id = p_location_id
    )
    OR EXISTS (
      SELECT 1
      FROM public.v26_3_membership_scopes s
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      JOIN public.v26_3_location_brands lb ON lb.brand_id = s.brand_id AND lb.org_id = s.org_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND s.org_id = p_org_id
        AND s.status = 'active'
        AND s.scope_type = 'brand'
        AND lb.location_id = p_location_id
        AND lb.is_active = true
    );
$$;

REVOKE ALL ON FUNCTION public.v26_3_can_view_org_hierarchy(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_view_consolidated_org(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_has_brand_access(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_has_location_access(UUID, UUID) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.v26_3_can_view_org_hierarchy(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_view_consolidated_org(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_has_brand_access(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_has_location_access(UUID, UUID) TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 9. Least-Privilege ACL & Strict Row Level Security on ALL 6 New Tables
-- ----------------------------------------------------------------------------
REVOKE ALL ON TABLE public.v26_3_business_groups      FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_3_org_brands           FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_3_org_locations        FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_3_location_brands      FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_3_membership_scopes    FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_3_hierarchy_audit_logs FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_3_business_groups      TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_3_org_brands           TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_3_org_locations        TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_3_location_brands      TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_3_membership_scopes    TO service_role;
GRANT SELECT, INSERT         ON TABLE public.v26_3_hierarchy_audit_logs TO service_role;

GRANT SELECT ON TABLE public.v26_3_business_groups      TO authenticated;
GRANT SELECT ON TABLE public.v26_3_org_brands           TO authenticated;
GRANT SELECT ON TABLE public.v26_3_org_locations        TO authenticated;
GRANT SELECT ON TABLE public.v26_3_location_brands      TO authenticated;
GRANT SELECT ON TABLE public.v26_3_membership_scopes    TO authenticated;
GRANT SELECT ON TABLE public.v26_3_hierarchy_audit_logs TO authenticated;

ALTER TABLE public.v26_3_business_groups      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_org_brands           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_org_locations        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_location_brands      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_membership_scopes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_hierarchy_audit_logs ENABLE ROW LEVEL SECURITY;

-- Strict SELECT policies (writes remain server-side service_role only!)
DROP POLICY IF EXISTS p_v26_3_groups_select ON public.v26_3_business_groups;
CREATE POLICY p_v26_3_groups_select ON public.v26_3_business_groups
  FOR SELECT TO authenticated
  USING (
    public.v14_is_platform_admin()
    OR EXISTS (
      SELECT 1 FROM public.v14_organizations o
      WHERE o.business_group_id = v26_3_business_groups.id
        AND public.v26_3_can_view_consolidated_org(o.id)
    )
  );

DROP POLICY IF EXISTS p_v26_3_brands_select ON public.v26_3_org_brands;
CREATE POLICY p_v26_3_brands_select ON public.v26_3_org_brands
  FOR SELECT TO authenticated
  USING (public.v26_3_has_brand_access(org_id, id));

DROP POLICY IF EXISTS p_v26_3_locations_select ON public.v26_3_org_locations;
CREATE POLICY p_v26_3_locations_select ON public.v26_3_org_locations
  FOR SELECT TO authenticated
  USING (public.v26_3_has_location_access(org_id, id));

DROP POLICY IF EXISTS p_v26_3_location_brands_select ON public.v26_3_location_brands;
CREATE POLICY p_v26_3_location_brands_select ON public.v26_3_location_brands
  FOR SELECT TO authenticated
  USING (public.v26_3_has_location_access(org_id, location_id) AND public.v26_3_has_brand_access(org_id, brand_id));

DROP POLICY IF EXISTS p_v26_3_scopes_select ON public.v26_3_membership_scopes;
CREATE POLICY p_v26_3_scopes_select ON public.v26_3_membership_scopes
  FOR SELECT TO authenticated
  USING (
    public.v26_3_can_view_consolidated_org(org_id)
    OR EXISTS (
      SELECT 1 FROM public.v14_organization_memberships m
      WHERE m.id = v26_3_membership_scopes.membership_id
        AND m.user_id = auth.uid()
        AND m.status = 'active'
    )
  );

DROP POLICY IF EXISTS p_v26_3_audit_select ON public.v26_3_hierarchy_audit_logs;
CREATE POLICY p_v26_3_audit_select ON public.v26_3_hierarchy_audit_logs
  FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR public.v26_3_can_view_consolidated_org(org_id));
-- END INLINE CANDIDATE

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
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'v26_website_audit_logs is append-only' THEN RAISE; END IF;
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
-- BEGIN INLINE POST CHECK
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
-- END INLINE POST CHECK

-- Successful structural checks are NOT authorization for migration or production.
SELECT 'PASS' AS structural_status, 'HOLD' AS migration_status,
  'WARN: authenticated scoped business RLS and hierarchy cycle tests not yet completed' AS detail;

-- Always roll back in dry-run!
ROLLBACK;
