-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 STANDALONE Dry-Run & Security Test Suite v2
-- 100% SUPABASE SQL EDITOR COMPATIBLE (zero psql include meta-commands!)
-- Wraps EVERYTHING in BEGIN ... ROLLBACK — zero persistent data or schema.
-- Executes REAL PostgreSQL RLS tests under SET LOCAL ROLE authenticated + JWT
-- across ALL 7 personas (with RESET ROLE before logging to temp ledger).
-- ============================================================================

BEGIN;

SET lock_timeout = '5s';
SET statement_timeout = '60s';

CREATE TEMP TABLE _v26_3_dryrun_results (
  seq INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category TEXT NOT NULL,
  test_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PASS','WARN','FAIL')),
  evidence TEXT NOT NULL
) ON COMMIT DROP;

-- ============================================================================
-- PART 1: INLINE MIGRATION #19 (Exact copy of BIZBOX_V26_3_MIGRATION_19.sql)
-- ============================================================================
-- ============================================================================
-- BIZBOX 360 V26.3 — Migration #19 (SECURITY HARDENED v2 — REVIEW ONLY)
-- STATUS: TECHNICAL REVIEW ONLY — DO NOT EXECUTE ON PRODUCTION WITHOUT TIM APPROVAL
-- Review candidate based on AIS main 5437ff97. HOLD: independent security corrections;
-- no production approval. See PROPOSAL for remaining concurrent and service-role gates.
-- Baseline: Migrations #1-#18 (107 public tables on Supabase dknrnzxwgqkfdtscrqkv)
-- Expected after apply: 113 public tables (+6 additive tables, 0 dropped)
--
-- P0/P1 SECURITY CLOSURES IN v2:
--   [P0] Replaces permissive legacy FOR ALL RLS policies on v14_products,
--        v14_product_variants, and v14_inventory with brand/location-aware policies.
--   [P0] Safe legacy NULL handling: brand_id IS NULL / location_id IS NULL rows
--        are accessible to org-scoped owners/admins (and approved public reads on
--        products), NEVER leaked to brand- or location-restricted members.
--   [P0] Shared multi-brand location isolation: optional brand_id on location
--        scopes pins staff strictly to (location_id, brand_id) with ZERO cross-brand
--        leakage across shared warehouses/HQs.
--   [P0] Separates READ, WRITE, MANAGE_SCOPES, and CONSOLIDATED_REPORT permissions.
--   [P0] Checks active status on membership, scope, brand, and location rows.
--   [P0] Explicit note: service_role bypasses RLS — see PROPOSAL.md for mandatory
--        server-side checks across api/v1/websites/* and admin/store modules.
--   [P1] Recursive CTE trigger blocks multi-level parent_location_id cycles (A->B->C->A).
--   [P1] CHECK constraint strictly separates independent franchise_partner rows
--        from company-owned branches.
--   [P1] Preserves uq_v26_websites_org_free_plan & NEXO live_sync_enabled = false.
-- ============================================================================

SET lock_timeout = '5s';
SET statement_timeout = '60s';

-- ----------------------------------------------------------------------------
-- 0. Preflight Assertions (fail-closed if baseline Migrations #1-#18 missing)
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.v14_organizations') IS NULL
     OR to_regclass('public.v14_organization_memberships') IS NULL
     OR to_regclass('public.v14_products') IS NULL
     OR to_regclass('public.v14_product_variants') IS NULL
     OR to_regclass('public.v14_inventory') IS NULL
     OR to_regclass('public.v26_business_websites') IS NULL
     OR to_regclass('public.v26_nexo_org_connections') IS NULL
     OR to_regprocedure('public.v26_block_audit_mutation()') IS NULL
     OR to_regprocedure('public.v14_is_platform_admin()') IS NULL
     OR to_regprocedure('public.bizbox_is_platform_admin_aal2()') IS NULL
     OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid = to_regclass('public.v14_products')
                    AND attname = 'owner_approved' AND NOT attisdropped)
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
-- 2. UUID-Linked Organization Brands (AG corporate + ROAR Coffee commercial)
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
--    P1: Independent franchise_partner is strictly isolated from company branches.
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
    CHECK (parent_location_id IS NULL OR parent_location_id <> id),
  CONSTRAINT chk_v26_3_franchise_isolated
    CHECK (
      location_type <> 'franchise_partner'
      OR (
        is_independent_partner = true
        AND dependent_tax_code IS NULL
        AND is_shared_multi_brand = false
      )
    )
);

CREATE INDEX IF NOT EXISTS idx_v26_3_org_locations_org_type_status
  ON public.v26_3_org_locations (org_id, location_type, status);
CREATE INDEX IF NOT EXISTS idx_v26_3_org_locations_parent
  ON public.v26_3_org_locations (org_id, parent_location_id);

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
CREATE INDEX IF NOT EXISTS idx_v26_3_location_brands_org_loc
  ON public.v26_3_location_brands (org_id, location_id) WHERE is_active = true;

-- ----------------------------------------------------------------------------
-- 5. Membership Scope Assignments (Org / Brand / Location Scoped RBAC)
--    NOTE: scope_type = 'location' supports OPTIONAL brand_id restriction so
--    staff at a shared multi-brand location can be strictly pinned to ONE brand.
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
  ),
  CONSTRAINT chk_v26_3_org_roles_scope_match CHECK (
    scope_role NOT IN ('legal_entity_owner', 'org_admin', 'finance_consolidated_viewer')
    OR scope_type = 'organization'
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

-- ----------------------------------------------------------------------------
-- 7. Integrity Triggers: Multi-Level Cycle Prevention + Shared-Location Brand Guard
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.v26_3_prevent_location_cycle()
RETURNS TRIGGER
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  -- Serialize graph writers and use a fresh READ COMMITTED snapshot after locking.
  -- Fail closed at other isolation levels; concurrent-session testing remains HOLD.
  IF pg_catalog.current_setting('transaction_isolation') <> 'read committed' THEN
    RAISE EXCEPTION 'HIERARCHY_REQUIRES_READ_COMMITTED';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(190260031::bigint);
  IF EXISTS (
    WITH RECURSIVE ancestors(id, org_id, parent_location_id, visited, cycle) AS (
      SELECT l.id, l.org_id, l.parent_location_id, ARRAY[l.id], false
      FROM public.v26_3_org_locations l
      UNION ALL
      SELECT p.id, p.org_id, p.parent_location_id, a.visited || p.id, p.id = ANY(a.visited)
      FROM ancestors a
      JOIN public.v26_3_org_locations p ON p.id = a.parent_location_id AND p.org_id = a.org_id
      WHERE NOT a.cycle
    )
    SELECT 1 FROM ancestors WHERE cycle
  ) THEN
    RAISE EXCEPTION 'HIERARCHY_CYCLE_ERROR: parent graph contains a cycle.' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END $$;

CREATE OR REPLACE FUNCTION public.v26_3_validate_location_brand_scope()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- If a location scope specifies a brand_id, that brand MUST be actively linked to the location
  IF NEW.scope_type = 'location' AND NEW.brand_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.v26_3_location_brands lb
      WHERE lb.org_id = NEW.org_id
        AND lb.location_id = NEW.location_id
        AND lb.brand_id = NEW.brand_id
        AND lb.is_active = true
    ) THEN
      RAISE EXCEPTION 'SCOPE_INVALID: brand_id % is not actively linked to location_id %.', NEW.brand_id, NEW.location_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.v26_3_prevent_location_cycle() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.v26_3_validate_location_brand_scope() FROM PUBLIC, anon, authenticated, service_role;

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
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_scopes_brand_loc_guard') THEN
    CREATE TRIGGER trg_v26_3_scopes_brand_loc_guard BEFORE INSERT OR UPDATE OF scope_type, location_id, brand_id, org_id
      ON public.v26_3_membership_scopes
      FOR EACH ROW EXECUTE FUNCTION public.v26_3_validate_location_brand_scope();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_v26_3_audit_immutable') THEN
    CREATE TRIGGER trg_v26_3_audit_immutable BEFORE UPDATE OR DELETE ON public.v26_3_hierarchy_audit_logs
      FOR EACH ROW EXECUTE FUNCTION public.v26_block_audit_mutation();
  END IF;
END $$;

-- Replace prior row trigger, including on review reapply, with a statement guard.
DROP TRIGGER IF EXISTS trg_v26_3_locations_cycle_guard ON public.v26_3_org_locations;
CREATE TRIGGER trg_v26_3_locations_cycle_guard
  AFTER INSERT OR UPDATE OF id, parent_location_id, org_id ON public.v26_3_org_locations
  FOR EACH STATEMENT EXECUTE FUNCTION public.v26_3_prevent_location_cycle();
-- Assert pre-existing graph integrity without changing rows.
UPDATE public.v26_3_org_locations SET parent_location_id = parent_location_id WHERE false;

-- ----------------------------------------------------------------------------
-- 8. Backward-Compatible Nullable Columns on Existing Tables (ZERO data loss)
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

-- Widen v26_nexo_org_connections CHECK while keeping live_sync_enabled = false
DO $$
DECLARE
  c_name text;
BEGIN
  SELECT conname INTO c_name
  FROM pg_constraint
  WHERE conrelid = 'public.v26_nexo_org_connections'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) LIKE '%connector_id%';
  IF c_name IS NOT NULL AND c_name <> 'chk_v26_3_nexo_connector_id' THEN
    EXECUTE format('ALTER TABLE public.v26_nexo_org_connections DROP CONSTRAINT %I', c_name);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_v26_3_nexo_connector_id') THEN
    ALTER TABLE public.v26_nexo_org_connections
      ADD CONSTRAINT chk_v26_3_nexo_connector_id
      CHECK (connector_id IN (
        'nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra','nexa','roar-coffee-v3'
      ));
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 9. Granular, Active-Status-Checked RLS Helpers (READ / WRITE / MANAGE / CONSOLIDATED)
--    Zero cross-brand leak via shared locations!
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.v26_3_can_manage_org(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.v14_is_platform_admin()
    OR EXISTS (
      SELECT 1 FROM public.v14_organization_memberships m
      WHERE m.user_id = auth.uid()
        AND m.org_id = p_org_id
        AND m.status = 'active'
        AND m.role_code = 'business_owner'
    )
    OR EXISTS (
      SELECT 1 FROM public.v26_3_membership_scopes s
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND s.org_id = p_org_id
        AND s.status = 'active'
        AND s.scope_type = 'organization'
        AND s.scope_role IN ('legal_entity_owner', 'org_admin')
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_view_consolidated_org(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.v26_3_can_manage_org(p_org_id)
    OR EXISTS (
      SELECT 1 FROM public.v26_3_membership_scopes s
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND s.org_id = p_org_id
        AND s.status = 'active'
        AND s.scope_type = 'organization'
        AND s.can_view_consolidated = true
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_read_brand(p_org_id UUID, p_brand_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.v26_3_can_view_consolidated_org(p_org_id)
    OR EXISTS (
      SELECT 1 FROM public.v26_3_org_brands b
      WHERE b.id = p_brand_id AND b.org_id = p_org_id AND b.status IN ('draft', 'active')
        AND (
          EXISTS (
            SELECT 1 FROM public.v26_3_membership_scopes s
            JOIN public.v14_organization_memberships m ON m.id = s.membership_id
            WHERE m.user_id = auth.uid() AND m.status = 'active'
              AND s.org_id = p_org_id AND s.status = 'active'
              AND s.scope_type = 'brand' AND s.brand_id = p_brand_id
          )
          OR EXISTS (
            -- Shared location ONLY grants read to brand if scope explicitly matches brand_id
            -- OR scope is unrestricted shared location (brand_id IS NULL) AND location_brands is active!
            SELECT 1 FROM public.v26_3_membership_scopes s
            JOIN public.v14_organization_memberships m ON m.id = s.membership_id
            JOIN public.v26_3_location_brands lb ON lb.location_id = s.location_id AND lb.org_id = s.org_id
            JOIN public.v26_3_org_locations l ON l.id = s.location_id AND l.org_id = s.org_id
            WHERE m.user_id = auth.uid() AND m.status = 'active'
              AND s.org_id = p_org_id AND s.status = 'active'
              AND s.scope_type = 'location'
              AND l.status = 'active'
              AND lb.is_active = true
              AND lb.brand_id = p_brand_id
              AND (s.brand_id IS NULL OR s.brand_id = p_brand_id)
          )
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_write_brand(p_org_id UUID, p_brand_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.v26_3_can_manage_org(p_org_id)
    OR EXISTS (
      SELECT 1 FROM public.v26_3_org_brands b
      JOIN public.v26_3_membership_scopes s ON s.org_id = b.org_id AND s.brand_id = b.id
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id
      WHERE b.id = p_brand_id AND b.org_id = p_org_id AND b.status IN ('draft', 'active')
        AND m.user_id = auth.uid() AND m.status = 'active'
        AND s.status = 'active'
        AND s.scope_type = 'brand'
        AND s.scope_role IN ('brand_manager', 'brand_editor')
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_read_location(p_org_id UUID, p_location_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT (
    CASE WHEN p_location_id IS NULL
      THEN public.v26_3_can_view_consolidated_org(p_org_id)
      ELSE public.v26_3_can_view_consolidated_org(p_org_id)
        OR EXISTS (
          SELECT 1 FROM public.v26_3_org_locations l
          WHERE l.id = p_location_id AND l.org_id = p_org_id AND l.status IN ('draft', 'active')
            AND (
              EXISTS (
                SELECT 1 FROM public.v26_3_membership_scopes s
                JOIN public.v14_organization_memberships m ON m.id = s.membership_id
                WHERE m.user_id = auth.uid() AND m.status = 'active'
                  AND s.org_id = p_org_id AND s.status = 'active'
                  AND s.scope_type = 'location' AND s.location_id = p_location_id
              )
              OR EXISTS (
                SELECT 1 FROM public.v26_3_membership_scopes s
                JOIN public.v14_organization_memberships m ON m.id = s.membership_id
                JOIN public.v26_3_location_brands lb ON lb.brand_id = s.brand_id AND lb.org_id = s.org_id
                WHERE m.user_id = auth.uid() AND m.status = 'active'
                  AND s.org_id = p_org_id AND s.status = 'active'
                  AND s.scope_type = 'brand'
                  AND lb.location_id = p_location_id
                  AND lb.is_active = true
              )
            )
        )
    END
  );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_write_location(p_org_id UUID, p_location_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT (
    CASE WHEN p_location_id IS NULL
      THEN public.v26_3_can_manage_org(p_org_id)
      ELSE public.v26_3_can_manage_org(p_org_id)
        OR EXISTS (
          SELECT 1 FROM public.v26_3_org_locations l
          JOIN public.v26_3_membership_scopes s ON s.org_id = l.org_id AND s.location_id = l.id
          JOIN public.v14_organization_memberships m ON m.id = s.membership_id
          WHERE l.id = p_location_id AND l.org_id = p_org_id AND l.status = 'active'
            AND m.user_id = auth.uid() AND m.status = 'active'
            AND s.status = 'active'
            AND s.scope_type = 'location'
            AND s.scope_role IN ('branch_manager', 'warehouse_operator', 'factory_operator')
        )
    END
  );
$$;

-- Safe legacy NULL handling for products: NULL brand_id is ONLY org-owner/admin (not brand-restricted!)
CREATE OR REPLACE FUNCTION public.v26_3_can_read_product(p_org_id UUID, p_brand_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT CASE
    WHEN p_brand_id IS NULL THEN public.v26_3_can_view_consolidated_org(p_org_id)
    ELSE public.v26_3_can_read_brand(p_org_id, p_brand_id)
  END;
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_write_product(p_org_id UUID, p_brand_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT CASE
    WHEN p_brand_id IS NULL THEN public.v26_3_can_manage_org(p_org_id)
    ELSE public.v26_3_can_write_brand(p_org_id, p_brand_id)
  END;
$$;

-- Also harden inventory brand+location intersection when product has brand_id
CREATE OR REPLACE FUNCTION public.v26_3_can_read_inventory_row(p_org_id UUID, p_location_id UUID, p_product_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.v26_3_can_view_consolidated_org(p_org_id)
    OR EXISTS (
      -- A single scope must authorize the exact brand/location pair, never a union
      -- of brands from one location and locations from another. Legacy NULLs
      -- stay consolidated-only.
      SELECT 1 FROM public.v14_products p
      JOIN public.v26_3_org_brands b ON b.id = p.brand_id AND b.org_id = p.org_id
      JOIN public.v26_3_org_locations l ON l.id = p_location_id AND l.org_id = p.org_id
      JOIN public.v26_3_location_brands lb ON lb.location_id = l.id AND lb.brand_id = b.id
        AND lb.org_id = p.org_id AND lb.is_active
      JOIN public.v26_3_membership_scopes s ON s.org_id = p.org_id AND s.status = 'active'
      JOIN public.v14_organization_memberships m ON m.id = s.membership_id AND m.org_id = s.org_id
      WHERE p.id = p_product_id AND p.org_id = p_org_id
        AND b.status IN ('draft','active') AND l.status = 'active'
        AND m.user_id = auth.uid() AND m.status = 'active'
        AND ((s.scope_type = 'brand' AND s.brand_id = b.id)
          OR (s.scope_type = 'location' AND s.location_id = l.id
              AND (s.brand_id IS NULL OR s.brand_id = b.id)))
    );
$$;

CREATE OR REPLACE FUNCTION public.v26_3_can_write_inventory_row(p_org_id UUID, p_location_id UUID, p_product_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.v26_3_can_manage_org(p_org_id)
    OR (
      p_location_id IS NOT NULL
      AND public.v26_3_can_write_location(p_org_id, p_location_id)
      AND EXISTS (
        SELECT 1 FROM public.v14_products p
        WHERE p.id = p_product_id AND p.org_id = p_org_id
          AND (
            (p.brand_id IS NOT NULL AND EXISTS (
              SELECT 1 FROM public.v26_3_membership_scopes s
              JOIN public.v14_organization_memberships m ON m.id = s.membership_id
              JOIN public.v26_3_location_brands lb ON lb.location_id = p_location_id AND lb.brand_id = p.brand_id AND lb.org_id = p_org_id AND lb.is_active = true
              WHERE m.user_id = auth.uid() AND m.status = 'active'
                AND s.org_id = p_org_id AND s.status = 'active'
                AND s.scope_type = 'location' AND s.location_id = p_location_id
                AND s.scope_role IN ('branch_manager', 'warehouse_operator', 'factory_operator')
                AND (s.brand_id IS NULL OR s.brand_id = p.brand_id)
            ))
            OR (p.brand_id IS NULL AND public.v26_3_can_manage_org(p_org_id))
          )
      )
    );
$$;

REVOKE ALL ON FUNCTION public.v26_3_can_manage_org(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_view_consolidated_org(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_read_brand(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_write_brand(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_read_location(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_write_location(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_read_product(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_write_product(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_read_inventory_row(UUID, UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.v26_3_can_write_inventory_row(UUID, UUID, UUID) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.v26_3_can_manage_org(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_view_consolidated_org(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_read_brand(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_write_brand(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_read_location(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_write_location(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_read_product(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_write_product(UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_read_inventory_row(UUID, UUID, UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_can_write_inventory_row(UUID, UUID, UUID) TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 10. Least-Privilege ACL & Strict RLS on ALL 6 New Tables
--     (Writes restricted to org owners/managers or server-side service_role!)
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

-- Scoped write grants gated strictly by RLS (org owner/admin only; no DELETE!)
GRANT INSERT, UPDATE ON TABLE public.v26_3_org_brands        TO authenticated;
GRANT INSERT, UPDATE ON TABLE public.v26_3_org_locations     TO authenticated;
GRANT INSERT, UPDATE ON TABLE public.v26_3_location_brands   TO authenticated;
GRANT INSERT, UPDATE ON TABLE public.v26_3_membership_scopes TO authenticated;

ALTER TABLE public.v26_3_business_groups      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_org_brands           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_org_locations        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_location_brands      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_membership_scopes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_3_hierarchy_audit_logs ENABLE ROW LEVEL SECURITY;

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
  USING (public.v26_3_can_read_brand(org_id, id));

DROP POLICY IF EXISTS p_v26_3_brands_write ON public.v26_3_org_brands;
CREATE POLICY p_v26_3_brands_write ON public.v26_3_org_brands
  FOR INSERT TO authenticated
  WITH CHECK (public.v26_3_can_manage_org(org_id));

DROP POLICY IF EXISTS p_v26_3_brands_update ON public.v26_3_org_brands;
CREATE POLICY p_v26_3_brands_update ON public.v26_3_org_brands
  FOR UPDATE TO authenticated
  USING (public.v26_3_can_write_brand(org_id, id))
  WITH CHECK (public.v26_3_can_write_brand(org_id, id));

DROP POLICY IF EXISTS p_v26_3_locations_select ON public.v26_3_org_locations;
CREATE POLICY p_v26_3_locations_select ON public.v26_3_org_locations
  FOR SELECT TO authenticated
  USING (public.v26_3_can_read_location(org_id, id));

DROP POLICY IF EXISTS p_v26_3_locations_insert ON public.v26_3_org_locations;
CREATE POLICY p_v26_3_locations_insert ON public.v26_3_org_locations
  FOR INSERT TO authenticated
  WITH CHECK (public.v26_3_can_manage_org(org_id));

DROP POLICY IF EXISTS p_v26_3_locations_update ON public.v26_3_org_locations;
CREATE POLICY p_v26_3_locations_update ON public.v26_3_org_locations
  FOR UPDATE TO authenticated
  USING (public.v26_3_can_manage_org(org_id))
  WITH CHECK (public.v26_3_can_manage_org(org_id));

DROP POLICY IF EXISTS p_v26_3_location_brands_select ON public.v26_3_location_brands;
CREATE POLICY p_v26_3_location_brands_select ON public.v26_3_location_brands
  FOR SELECT TO authenticated
  USING (public.v26_3_can_read_location(org_id, location_id) AND public.v26_3_can_read_brand(org_id, brand_id));

DROP POLICY IF EXISTS p_v26_3_location_brands_insert ON public.v26_3_location_brands;
CREATE POLICY p_v26_3_location_brands_insert ON public.v26_3_location_brands
  FOR INSERT TO authenticated
  WITH CHECK (public.v26_3_can_manage_org(org_id));

DROP POLICY IF EXISTS p_v26_3_location_brands_update ON public.v26_3_location_brands;
CREATE POLICY p_v26_3_location_brands_update ON public.v26_3_location_brands
  FOR UPDATE TO authenticated
  USING (public.v26_3_can_manage_org(org_id))
  WITH CHECK (public.v26_3_can_manage_org(org_id));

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

-- Scope assignments ONLY modifiable by org owner/admin or platform admin (anti-escalation!)
DROP POLICY IF EXISTS p_v26_3_scopes_insert ON public.v26_3_membership_scopes;
CREATE POLICY p_v26_3_scopes_insert ON public.v26_3_membership_scopes
  FOR INSERT TO authenticated
  WITH CHECK (public.v26_3_can_manage_org(org_id));

DROP POLICY IF EXISTS p_v26_3_scopes_update ON public.v26_3_membership_scopes;
CREATE POLICY p_v26_3_scopes_update ON public.v26_3_membership_scopes
  FOR UPDATE TO authenticated
  USING (public.v26_3_can_manage_org(org_id))
  WITH CHECK (public.v26_3_can_manage_org(org_id));

DROP POLICY IF EXISTS p_v26_3_audit_select ON public.v26_3_hierarchy_audit_logs;
CREATE POLICY p_v26_3_audit_select ON public.v26_3_hierarchy_audit_logs
  FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR public.v26_3_can_view_consolidated_org(org_id));

-- ----------------------------------------------------------------------------
-- 11. P0 FIX: Replace Permissive Legacy RLS Policies on Business Tables
--     (Prevents org-wide legacy FOR ALL policies from bypassing brand/location scope!)
-- ----------------------------------------------------------------------------

-- 11.1 v14_products
DROP POLICY IF EXISTS v14_products_public_or_tenant ON public.v14_products;
DROP POLICY IF EXISTS v14_products_tenant_write     ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_select       ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_anon_select  ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_insert       ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_update       ON public.v14_products;
DROP POLICY IF EXISTS p_v26_3_products_delete       ON public.v14_products;

CREATE POLICY p_v26_3_products_anon_select ON public.v14_products
  FOR SELECT TO anon USING (moderation_status = 'approved');

CREATE POLICY p_v26_3_products_select ON public.v14_products
  FOR SELECT TO authenticated
  USING (
    moderation_status = 'approved'
    OR public.v26_3_can_read_product(org_id, brand_id)
  );

CREATE POLICY p_v26_3_products_insert ON public.v14_products
  FOR INSERT TO authenticated
  WITH CHECK (public.v26_3_can_write_product(org_id, brand_id));

CREATE POLICY p_v26_3_products_update ON public.v14_products
  FOR UPDATE TO authenticated
  USING (public.v26_3_can_write_product(org_id, brand_id))
  WITH CHECK (public.v26_3_can_write_product(org_id, brand_id));

CREATE POLICY p_v26_3_products_delete ON public.v14_products
  FOR DELETE TO authenticated
  USING (public.v26_3_can_manage_org(org_id));

-- 11.2 v14_product_variants (inherits parent product brand scope!)
DROP POLICY IF EXISTS v14_variants_select     ON public.v14_product_variants;
DROP POLICY IF EXISTS v14_variants_write      ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_select ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_anon_select ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_insert ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_update ON public.v14_product_variants;
DROP POLICY IF EXISTS p_v26_3_variants_delete ON public.v14_product_variants;

CREATE POLICY p_v26_3_variants_anon_select ON public.v14_product_variants
  FOR SELECT TO anon USING (
    EXISTS (SELECT 1 FROM public.v14_products p
      WHERE p.id = v14_product_variants.product_id
      AND p.org_id = v14_product_variants.org_id
      AND p.moderation_status = 'approved')
  );

CREATE POLICY p_v26_3_variants_select ON public.v14_product_variants
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.id = v14_product_variants.product_id
        AND p.org_id = v14_product_variants.org_id
        AND (p.moderation_status = 'approved' OR public.v26_3_can_read_product(p.org_id, p.brand_id))
    )
  );

CREATE POLICY p_v26_3_variants_insert ON public.v14_product_variants
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.id = v14_product_variants.product_id
        AND p.org_id = v14_product_variants.org_id
        AND public.v26_3_can_write_product(p.org_id, p.brand_id)
    )
  );

CREATE POLICY p_v26_3_variants_update ON public.v14_product_variants
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.id = v14_product_variants.product_id
        AND p.org_id = v14_product_variants.org_id
        AND public.v26_3_can_write_product(p.org_id, p.brand_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.id = v14_product_variants.product_id
        AND p.org_id = v14_product_variants.org_id
        AND public.v26_3_can_write_product(p.org_id, p.brand_id)
    )
  );

CREATE POLICY p_v26_3_variants_delete ON public.v14_product_variants
  FOR DELETE TO authenticated
  USING (public.v26_3_can_manage_org(org_id));

-- 11.3 v14_inventory (strictly location AND product-brand intersection!)
DROP POLICY IF EXISTS v14_inventory_tenant     ON public.v14_inventory;
DROP POLICY IF EXISTS p_v26_3_inventory_select ON public.v14_inventory;
DROP POLICY IF EXISTS p_v26_3_inventory_insert ON public.v14_inventory;
DROP POLICY IF EXISTS p_v26_3_inventory_update ON public.v14_inventory;
DROP POLICY IF EXISTS p_v26_3_inventory_delete ON public.v14_inventory;

CREATE POLICY p_v26_3_inventory_select ON public.v14_inventory
  FOR SELECT TO authenticated
  USING (public.v26_3_can_read_inventory_row(org_id, location_id, product_id));

CREATE POLICY p_v26_3_inventory_insert ON public.v14_inventory
  FOR INSERT TO authenticated
  WITH CHECK (public.v26_3_can_write_inventory_row(org_id, location_id, product_id));

CREATE POLICY p_v26_3_inventory_update ON public.v14_inventory
  FOR UPDATE TO authenticated
  USING (public.v26_3_can_write_inventory_row(org_id, location_id, product_id))
  WITH CHECK (public.v26_3_can_write_inventory_row(org_id, location_id, product_id));

CREATE POLICY p_v26_3_inventory_delete ON public.v14_inventory
  FOR DELETE TO authenticated
  USING (public.v26_3_can_manage_org(org_id));

-- 12. Review-only draft editor publication gate. No new moderator grants.
-- The existing admin path uses verified AAL2 and the existing trusted service_role
-- path remains unchanged. Organization ownership/management is independent of a
-- lower editor scope. A user with both brand_manager and brand_editor scope is
-- conservatively draft-limited unless independently an authorized org manager.
CREATE OR REPLACE FUNCTION public.v26_3_editor_draft_only(p_org_id UUID, p_brand_id UUID)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.v26_3_membership_scopes s
    JOIN public.v14_organization_memberships m ON m.id = s.membership_id AND m.org_id = s.org_id
    WHERE m.user_id = auth.uid() AND m.status = 'active'
      AND s.org_id = p_org_id AND s.status = 'active'
      AND s.scope_type = 'brand' AND s.brand_id = p_brand_id
      AND s.scope_role = 'brand_editor'
  ) AND NOT (
    CASE WHEN public.v14_is_platform_admin()
      THEN public.bizbox_is_platform_admin_aal2()
      ELSE public.v26_3_can_manage_org(p_org_id)
    END
  );
$$;
REVOKE ALL ON FUNCTION public.v26_3_editor_draft_only(UUID, UUID) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.v26_3_editor_draft_only(UUID, UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.v26_3_enforce_editor_draft()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  draft_only BOOLEAN;
BEGIN
  -- SECURITY INVOKER: current_user is the actual PostgreSQL role, not a caller
  -- supplied JWT role string. Do not change existing server-side service_role
  -- imports, moderator operations, or other privileged maintenance contexts.
  IF current_user <> 'authenticated' THEN
    RETURN NEW;
  END IF;
  draft_only := public.v26_3_editor_draft_only(NEW.org_id, NEW.brand_id);
  IF TG_OP = 'UPDATE' THEN
    draft_only := draft_only OR public.v26_3_editor_draft_only(OLD.org_id, OLD.brand_id);
  END IF;
  IF draft_only THEN
    IF NEW.moderation_status IS DISTINCT FROM 'draft'
       OR NEW.owner_approved IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'BRAND_EDITOR_DRAFT_ONLY: editor cannot publish or approve products.' USING ERRCODE = '42501';
    END IF;
    IF TG_OP = 'UPDATE' THEN
      IF OLD.moderation_status IS DISTINCT FROM 'draft'
         OR OLD.owner_approved IS DISTINCT FROM false THEN
        RAISE EXCEPTION 'BRAND_EDITOR_DRAFT_ONLY: editor cannot change a non-draft or approved product.' USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.v26_3_enforce_editor_draft() FROM PUBLIC, anon, authenticated, service_role;
DROP TRIGGER IF EXISTS trg_v26_3_editor_draft_guard ON public.v14_products;
CREATE TRIGGER trg_v26_3_editor_draft_guard
  BEFORE INSERT OR UPDATE ON public.v14_products
  FOR EACH ROW EXECUTE FUNCTION public.v26_3_enforce_editor_draft();

-- ============================================================================
-- PART 2: REAL MULTI-IDENTITY RLS & INTEGRITY TESTS (ALL ROLLED BACK!)
-- ============================================================================
DO $$
DECLARE
  v_org_ag      UUID := '11111111-1111-4111-8111-111111111101';
  v_org_ext     UUID := '22222222-2222-4222-8222-222222222202';
  v_u_owner     UUID := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
  v_u_brand_mgr UUID := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2';
  v_u_br_mgr    UUID := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3';
  v_u_wh_roar   UUID := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4';
  v_u_staff     UUID := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5';
  v_u_revoked   UUID := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6';
  v_u_ext       UUID := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
  v_u_editor    UUID := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';

  v_m_editor UUID; v_p_editor UUID;
  v_m_owner     UUID; v_m_brand_mgr UUID; v_m_br_mgr UUID;
  v_m_wh_roar   UUID; v_m_staff UUID; v_m_revoked UUID; v_m_ext UUID;

  v_brand_ag    UUID; v_brand_rc UUID;
  v_loc_hq      UUID; v_loc_br1 UUID; v_loc_leaf UUID; v_loc_ext UUID;
  v_prod_ag     UUID; v_prod_rc UUID; v_prod_null UUID;
  v_root UUID; v_parent UUID; v_step UUID; v_approved UUID;
  v_cnt         INT;
  v_blocked     BOOLEAN;
BEGIN
  INSERT INTO auth.users (id, email)
  VALUES
    (v_u_owner, 'dryrun-owner@invalid.local'),
    (v_u_brand_mgr, 'dryrun-brandmgr@invalid.local'),
    (v_u_br_mgr, 'dryrun-brmgr@invalid.local'),
    (v_u_wh_roar, 'dryrun-whroar@invalid.local'),
    (v_u_staff, 'dryrun-staff@invalid.local'),
    (v_u_revoked, 'dryrun-revoked@invalid.local'),
    (v_u_ext, 'dryrun-ext@invalid.local'),
    (v_u_editor, 'dryrun-editor@invalid.local')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.v14_organizations (id, slug, legal_name, org_type)
  VALUES
    (v_org_ag,  'dryrun-ag-org',  'CÔNG TY CỔ PHẦN ĐẦU TƯ AG (DRY-RUN)', 'business'),
    (v_org_ext, 'dryrun-ext-org', 'Independent Test Tenant (DRY-RUN)', 'business');

  INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status)
  VALUES (v_org_ag, v_u_owner, 'business_owner', 'active') RETURNING id INTO v_m_owner;
  INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status)
  VALUES (v_org_ag, v_u_brand_mgr, 'distributor', 'active') RETURNING id INTO v_m_brand_mgr;
  INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status)
  VALUES (v_org_ag, v_u_br_mgr, 'distributor', 'active') RETURNING id INTO v_m_br_mgr;
  INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status)
  VALUES (v_org_ag, v_u_wh_roar, 'distributor', 'active') RETURNING id INTO v_m_wh_roar;
  INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status)
  VALUES (v_org_ag, v_u_staff, 'business_buyer', 'active') RETURNING id INTO v_m_staff;
  INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status)
  VALUES (v_org_ag, v_u_revoked, 'business_owner', 'revoked') RETURNING id INTO v_m_revoked;
  INSERT INTO public.v14_organization_memberships (org_id, user_id, role_code, status)
  VALUES (v_org_ext, v_u_ext, 'business_owner', 'active') RETURNING id INTO v_m_ext;
  INSERT INTO public.v14_organization_memberships (org_id,user_id,role_code,status)
  VALUES(v_org_ag,v_u_editor,'distributor','active') RETURNING id INTO v_m_editor;

  INSERT INTO public.v26_3_org_brands (org_id, brand_code, slug, brand_name, brand_type, status, is_demo)
  VALUES (v_org_ag, 'AG', 'ag', 'AG', 'corporate', 'active', true) RETURNING id INTO v_brand_ag;
  INSERT INTO public.v26_3_org_brands (org_id, brand_code, slug, brand_name, brand_type, status, is_demo)
  VALUES (v_org_ag, 'ROAR', 'roar-coffee', 'ROAR Coffee', 'commercial', 'active', true) RETURNING id INTO v_brand_rc;

  INSERT INTO public.v26_3_org_locations (org_id, location_code, location_name, location_type, is_shared_multi_brand, status, is_demo)
  VALUES (v_org_ag, 'HQ-SHARED', 'Shared HQ (DRY-RUN)', 'headquarters', true, 'active', true) RETURNING id INTO v_loc_hq;
  INSERT INTO public.v26_3_org_locations (org_id, parent_location_id, location_code, location_name, location_type, status, is_demo)
  VALUES (v_org_ag, v_loc_hq, 'BR-1', 'Branch 1 (DRY-RUN)', 'branch', 'active', true) RETURNING id INTO v_loc_br1;
  INSERT INTO public.v26_3_org_locations (org_id, parent_location_id, location_code, location_name, location_type, status, is_demo)
  VALUES (v_org_ag, v_loc_br1, 'WH-LEAF', 'Leaf Warehouse (DRY-RUN)', 'warehouse', 'active', true) RETURNING id INTO v_loc_leaf;
  INSERT INTO public.v26_3_org_locations (org_id, location_code, location_name, location_type, status, is_demo)
  VALUES (v_org_ext, 'EXT-HQ', 'External HQ (DRY-RUN)', 'headquarters', 'active', true) RETURNING id INTO v_loc_ext;

  INSERT INTO public.v26_3_location_brands (org_id, location_id, brand_id, relationship_role)
  VALUES
    (v_org_ag, v_loc_hq, v_brand_ag, 'primary'),
    (v_org_ag, v_loc_hq, v_brand_rc, 'shared_fulfillment'),
    (v_org_ag, v_loc_br1, v_brand_rc, 'operated_by');

  INSERT INTO public.v26_3_membership_scopes (org_id, membership_id, scope_type, scope_role, can_view_consolidated)
  VALUES (v_org_ag, v_m_owner, 'organization', 'legal_entity_owner', true);
  INSERT INTO public.v26_3_membership_scopes (org_id, membership_id, scope_type, brand_id, scope_role)
  VALUES (v_org_ag, v_m_brand_mgr, 'brand', v_brand_rc, 'brand_manager');
  INSERT INTO public.v26_3_membership_scopes (org_id, membership_id, scope_type, location_id, scope_role)
  VALUES (v_org_ag, v_m_br_mgr, 'location', v_loc_br1, 'branch_manager');
  INSERT INTO public.v26_3_membership_scopes (org_id, membership_id, scope_type, location_id, brand_id, scope_role)
  VALUES (v_org_ag, v_m_wh_roar, 'location', v_loc_hq, v_brand_rc, 'warehouse_operator');
  INSERT INTO public.v26_3_membership_scopes (org_id, membership_id, scope_type, location_id, scope_role)
  VALUES (v_org_ag, v_m_staff, 'location', v_loc_br1, 'location_staff');
  INSERT INTO public.v26_3_membership_scopes(org_id,membership_id,scope_type,brand_id,scope_role)
  VALUES(v_org_ag,v_m_editor,'brand',v_brand_rc,'brand_editor');

  INSERT INTO public.v14_products (org_id, brand_id, sku, slug, base_price_vnd, moderation_status)
  VALUES (v_org_ag, v_brand_ag, 'DR-AG-01', 'dryrun-ag-prod-01', 100000, 'draft') RETURNING id INTO v_prod_ag;
  INSERT INTO public.v14_products (org_id, brand_id, sku, slug, base_price_vnd, moderation_status)
  VALUES (v_org_ag, v_brand_rc, 'DR-RC-01', 'dryrun-rc-prod-01', 200000, 'draft') RETURNING id INTO v_prod_rc;
  INSERT INTO public.v14_products (org_id, brand_id, sku, slug, base_price_vnd, moderation_status)
  VALUES (v_org_ag, NULL, 'DR-LEG-NULL', 'dryrun-legacy-null-01', 50000, 'draft') RETURNING id INTO v_prod_null;

  INSERT INTO public.v14_inventory (org_id, product_id, location_id, warehouse_code, quantity_on_hand)
  VALUES (v_org_ag, v_prod_rc, v_loc_hq, 'HQ-RC', 10);
  INSERT INTO public.v14_inventory (org_id, product_id, location_id, warehouse_code, quantity_on_hand)
  VALUES (v_org_ag, v_prod_ag, v_loc_hq, 'HQ-AG', 20);
  INSERT INTO public.v14_inventory (org_id, product_id, location_id, warehouse_code, quantity_on_hand)
  VALUES (v_org_ag, v_prod_null, NULL, 'LEGACY', 30);

  -- [P1] Multi-level cycle blocked (HQ -> BR1 -> LEAF -> HQ)
  v_blocked := false;
  BEGIN
    UPDATE public.v26_3_org_locations SET parent_location_id = v_loc_leaf WHERE id = v_loc_hq;
  EXCEPTION WHEN others THEN v_blocked := true;
  END;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('INTEGRITY','multi_level_location_cycle_blocked', CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END, 'HQ->BR1->LEAF->HQ raises HIERARCHY_CYCLE_ERROR');

  -- [P1] Independent franchise_partner isolation
  v_blocked := false;
  BEGIN
    INSERT INTO public.v26_3_org_locations (org_id, location_code, location_name, location_type, dependent_tax_code, is_independent_partner, is_demo)
    VALUES (v_org_ag, 'BAD-FRANCHISE', 'Bad Franchise', 'franchise_partner', '0101010101-001', true, true);
  EXCEPTION WHEN check_violation THEN v_blocked := true;
  END;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('INTEGRITY','franchise_partner_isolated_check', CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END, 'Rejects dependent_tax_code on franchise_partner');

  -- [P0] Unlinked brand on location scope rejected by trigger
  v_blocked := false;
  BEGIN
    INSERT INTO public.v26_3_membership_scopes (org_id, membership_id, scope_type, location_id, brand_id, scope_role)
    VALUES (v_org_ag, v_m_staff, 'location', v_loc_br1, v_brand_ag, 'location_staff');
  EXCEPTION WHEN others THEN v_blocked := true;
  END;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('SHARED_LOC','unlinked_brand_location_scope_blocked', CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END, 'Rejects assigning AG scope on BR-1 (ROAR-only)');

  -- [P0] Cross-tenant composite FK rejected
  v_blocked := false;
  BEGIN
    INSERT INTO public.v26_3_location_brands (org_id, location_id, brand_id, relationship_role)
    VALUES (v_org_ag, v_loc_ext, v_brand_rc, 'display_only');
  EXCEPTION WHEN foreign_key_violation THEN v_blocked := true;
  END;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('TENANT_ISO','cross_tenant_location_brand_fk_blocked', CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END, 'Composite FK rejects AG brand linked to EXT location');

  -- === PERSONA 1: org_owner (SELECT products=3, inventory=3) ===
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_owner, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_cnt FROM public.v14_products WHERE org_id = v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_OWNER','org_owner_select_all_3_products_incl_legacy_null', CASE WHEN v_cnt = 3 THEN 'PASS' ELSE 'FAIL' END, format('rows=%s (expected 3)', v_cnt));

  -- === PERSONA 2: brand_manager ROAR (SELECT=1, cannot INSERT AG product, cannot escalate scope) ===
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_brand_mgr, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_cnt FROM public.v14_products WHERE org_id = v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_BRAND','brand_manager_roar_select_only_roar_product', CASE WHEN v_cnt = 1 THEN 'PASS' ELSE 'FAIL' END, format('rows=%s (expected 1)', v_cnt));

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_brand_mgr, 'role', 'authenticated')::text, true);
  v_blocked := false;
  BEGIN
    INSERT INTO public.v14_products (org_id, brand_id, sku, slug, base_price_vnd, moderation_status)
    VALUES (v_org_ag, v_brand_ag, 'BAD-AG-INS', 'bad-ag-ins', 1000, 'draft');
  EXCEPTION WHEN insufficient_privilege THEN v_blocked := true;
  END;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_BRAND','brand_manager_roar_cannot_insert_ag_product', CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END, 'RLS WITH CHECK denied cross-brand INSERT');

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_brand_mgr, 'role', 'authenticated')::text, true);
  v_blocked := false;
  BEGIN
    INSERT INTO public.v26_3_membership_scopes (org_id, membership_id, scope_type, scope_role, can_view_consolidated)
    VALUES (v_org_ag, v_m_brand_mgr, 'organization', 'legal_entity_owner', true);
  EXCEPTION WHEN insufficient_privilege THEN v_blocked := true;
  END;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_ESCALATION','brand_manager_cannot_self_escalate_scope', CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END, 'RLS denied scope escalation');

  -- === PERSONA 3: branch_manager (BR-1 linked to ROAR -> sees ROAR product, 0 AG, 0 legacy NULL, cannot DELETE) ===
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_br_mgr, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_cnt FROM public.v14_products WHERE org_id = v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_BRANCH','branch_manager_sees_only_linked_roar_product', CASE WHEN v_cnt = 1 THEN 'PASS' ELSE 'FAIL' END, format('rows=%s (expected 1)', v_cnt));

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_br_mgr, 'role', 'authenticated')::text, true);
  DELETE FROM public.v14_products WHERE id = v_prod_rc;
  GET DIAGNOSTICS v_cnt = ROW_COUNT;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_BRANCH','branch_manager_cannot_delete_product', CASE WHEN v_cnt = 0 THEN 'PASS' ELSE 'FAIL' END, format('deleted=%s (expected 0)', v_cnt));

  -- === PERSONA 4: warehouse_operator pinned (HQ, ROAR) -> sees ONLY 1 inventory row (ROAR@HQ), cannot edit brand ===
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_wh_roar, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_cnt FROM public.v14_inventory WHERE org_id = v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_SHARED_LOC','shared_hq_roar_operator_inventory_isolated', CASE WHEN v_cnt = 1 THEN 'PASS' ELSE 'FAIL' END, format('rows=%s (expected 1 ROAR@HQ only)', v_cnt));

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_wh_roar, 'role', 'authenticated')::text, true);
  UPDATE public.v26_3_org_brands SET brand_name = 'HACKED' WHERE id = v_brand_rc;
  GET DIAGNOSTICS v_cnt = ROW_COUNT;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_SHARED_LOC','warehouse_operator_cannot_update_brand_master', CASE WHEN v_cnt = 0 THEN 'PASS' ELSE 'FAIL' END, format('updated=%s (expected 0)', v_cnt));

  -- === PERSONA 5: restricted location_staff (cannot update inventory) ===
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_staff, 'role', 'authenticated')::text, true);
  UPDATE public.v14_inventory SET quantity_on_hand = 999 WHERE org_id = v_org_ag;
  GET DIAGNOSTICS v_cnt = ROW_COUNT;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_STAFF','location_staff_cannot_update_inventory', CASE WHEN v_cnt = 0 THEN 'PASS' ELSE 'FAIL' END, format('updated=%s (expected 0)', v_cnt));

  -- === PERSONA 6: revoked_member (0 draft products, 0 inventory) ===
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_revoked, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_cnt FROM public.v14_products WHERE org_id = v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_REVOKED','revoked_member_sees_zero_draft_products', CASE WHEN v_cnt = 0 THEN 'PASS' ELSE 'FAIL' END, format('rows=%s (expected 0)', v_cnt));

  -- === PERSONA 7: independent_tenant (0 AG/ROAR draft products, 0 inventory) ===
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_ext, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_cnt FROM public.v14_products WHERE org_id = v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_CROSS_TENANT','independent_tenant_sees_zero_ag_roar_products', CASE WHEN v_cnt = 0 THEN 'PASS' ELSE 'FAIL' END, format('rows=%s (expected 0)', v_cnt));

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u_ext, 'role', 'authenticated')::text, true);
  SELECT count(*) INTO v_cnt FROM public.v14_inventory WHERE org_id = v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('RLS_CROSS_TENANT','independent_tenant_sees_zero_ag_roar_inventory', CASE WHEN v_cnt = 0 THEN 'PASS' ELSE 'FAIL' END, format('rows=%s (expected 0)', v_cnt));

  -- Multiple scoped pairs must not combine AG at branch with ROAR at HQ.
  INSERT INTO public.v26_3_location_brands (org_id,location_id,brand_id,relationship_role)
  VALUES (v_org_ag,v_loc_br1,v_brand_ag,'operated_by');
  INSERT INTO public.v26_3_membership_scopes (org_id,membership_id,scope_type,location_id,brand_id,scope_role)
  VALUES (v_org_ag,v_m_wh_roar,'location',v_loc_br1,v_brand_ag,'warehouse_operator');
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',v_u_wh_roar,'role','authenticated')::text,true);
  SELECT count(*) INTO v_cnt FROM public.v14_inventory
    WHERE org_id=v_org_ag AND location_id=v_loc_hq AND product_id=v_prod_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES ('RLS_SHARED_LOC','crossed_scope_pair_denied',CASE WHEN v_cnt=0 THEN 'PASS' ELSE 'FAIL' END,'AG@HQ denied despite AG@BR-1 and ROAR@HQ');

  -- Public catalog must not execute revoked authenticated-only helpers.
  INSERT INTO public.v14_products(org_id,brand_id,sku,slug,base_price_vnd,moderation_status)
  VALUES(v_org_ag,v_brand_rc,'DR-APPROVED','dryrun-approved',1000,'approved') RETURNING id INTO v_approved;
  INSERT INTO public.v14_product_variants(org_id,product_id,variant_sku,price_vnd)
  VALUES(v_org_ag,v_approved,'DR-VAR-APPROVED',1000),(v_org_ag,v_prod_rc,'DR-VAR-DRAFT',1000);
  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims','{}',true);
  SELECT count(*) INTO v_cnt FROM public.v14_products WHERE org_id=v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES ('RLS_PUBLIC','anon_reads_approved_product_only',CASE WHEN v_cnt=1 THEN 'PASS' ELSE 'FAIL' END,format('rows=%s expected 1',v_cnt));
  SET LOCAL ROLE anon;
  SELECT count(*) INTO v_cnt FROM public.v14_product_variants WHERE org_id=v_org_ag;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES ('RLS_PUBLIC','anon_reads_approved_variant_only',CASE WHEN v_cnt=1 THEN 'PASS' ELSE 'FAIL' END,format('rows=%s expected 1',v_cnt));

  -- A fixed recursion depth must never allow a long cycle to pass.
  INSERT INTO public.v26_3_org_locations(org_id,location_code,location_name,location_type)
  VALUES(v_org_ag,'DR-DEEP-0','Depth 0','branch') RETURNING id INTO v_root;
  v_parent:=v_root;
  FOR i IN 1..33 LOOP
    INSERT INTO public.v26_3_org_locations(org_id,parent_location_id,location_code,location_name,location_type)
    VALUES(v_org_ag,v_parent,'DR-DEEP-'||i,'Depth '||i,'branch') RETURNING id INTO v_step;
    v_parent:=v_step;
  END LOOP;
  v_blocked:=false;
  BEGIN
    UPDATE public.v26_3_org_locations SET parent_location_id=v_parent WHERE id=v_root;
  EXCEPTION WHEN check_violation THEN
    IF SQLERRM NOT LIKE 'HIERARCHY_CYCLE_ERROR:%' THEN RAISE; END IF;
    v_blocked:=true;
  END;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES ('INTEGRITY','deep_34_node_cycle_denied',CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END,'34-node ancestor cycle rejected');

  -- Brand editor may create and change an unapproved draft; cannot expose
  -- content publicly by publishing or editing a product already approved.
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',v_u_editor,'role','authenticated')::text,true);
  INSERT INTO public.v14_products(org_id,brand_id,sku,slug,base_price_vnd,moderation_status,owner_approved)
  VALUES(v_org_ag,v_brand_rc,'DR-EDITOR','dryrun-editor',1000,'draft',false) RETURNING id INTO v_p_editor;
  UPDATE public.v14_products SET base_price_vnd=1100 WHERE id=v_p_editor;
  GET DIAGNOSTICS v_cnt=ROW_COUNT;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES('MODERATION','editor_creates_and_edits_draft',CASE WHEN v_cnt=1 THEN 'PASS' ELSE 'FAIL' END,'authenticated editor can insert and update own draft');

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',v_u_editor,'role','authenticated')::text,true);
  v_blocked:=false;
  BEGIN
    UPDATE public.v14_products SET moderation_status='approved' WHERE id=v_p_editor;
  EXCEPTION WHEN insufficient_privilege THEN
    IF SQLERRM NOT LIKE 'BRAND_EDITOR_DRAFT_ONLY:%' THEN RAISE; END IF;
    v_blocked:=true;
  END;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES('MODERATION','editor_cannot_publish_existing_draft',CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END,'explicit draft-only trigger denied UPDATE');

  SET LOCAL ROLE authenticated;
  v_blocked:=false;
  BEGIN
    UPDATE public.v14_products SET owner_approved=true WHERE id=v_p_editor;
  EXCEPTION WHEN insufficient_privilege THEN
    IF SQLERRM NOT LIKE 'BRAND_EDITOR_DRAFT_ONLY:%' THEN RAISE; END IF;
    v_blocked:=true;
  END;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES('MODERATION','editor_cannot_set_owner_approved',CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END,'editor cannot set catalog owner approval');

  SET LOCAL ROLE authenticated;
  v_blocked:=false;
  BEGIN
    INSERT INTO public.v14_products(org_id,brand_id,sku,slug,base_price_vnd,moderation_status,owner_approved)
    VALUES(v_org_ag,v_brand_rc,'DR-EDITOR-BYPASS','dryrun-editor-bypass',1000,'approved',true);
  EXCEPTION WHEN insufficient_privilege THEN
    IF SQLERRM NOT LIKE 'BRAND_EDITOR_DRAFT_ONLY:%' THEN RAISE; END IF;
    v_blocked:=true;
  END;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES('MODERATION','editor_cannot_insert_approved',CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END,'editor cannot seed pre-approved product');

  SET LOCAL ROLE authenticated;
  v_blocked:=false;
  BEGIN
    UPDATE public.v14_products SET base_price_vnd=9999 WHERE id=v_approved;
  EXCEPTION WHEN insufficient_privilege THEN
    IF SQLERRM NOT LIKE 'BRAND_EDITOR_DRAFT_ONLY:%' THEN RAISE; END IF;
    v_blocked:=true;
  END;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES('MODERATION','editor_cannot_edit_approved_product',CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END,'editor cannot silently edit published content');

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims',json_build_object('sub',v_u_owner,'role','authenticated')::text,true);
  UPDATE public.v14_products SET moderation_status='approved',owner_approved=true WHERE id=v_p_editor;
  GET DIAGNOSTICS v_cnt=ROW_COUNT;
  RESET ROLE;
  INSERT INTO _v26_3_dryrun_results(category,test_name,status,evidence)
  VALUES('MODERATION','existing_org_owner_approval_preserved',CASE WHEN v_cnt=1 THEN 'PASS' ELSE 'FAIL' END,'existing authorized org owner path unchanged');

  -- Immutable audit log guard
  INSERT INTO public.v26_3_hierarchy_audit_logs (org_id, actor_role, action, outcome, detail)
  VALUES (v_org_ag, 'dryrun', 'TEST_AUDIT_LOCK', 'allowed', 'dry-run immutability test');
  v_blocked := false;
  BEGIN
    DELETE FROM public.v26_3_hierarchy_audit_logs WHERE org_id = v_org_ag;
  EXCEPTION WHEN others THEN v_blocked := true;
  END;
  INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence)
  VALUES ('AUDIT','audit_log_delete_blocked', CASE WHEN v_blocked THEN 'PASS' ELSE 'FAIL' END, 'DELETE rejected by v26_block_audit_mutation()');
END $$;

-- ============================================================================
-- PART 3: INLINE POST-CHECK ASSERTIONS (zero psql include meta-commands!)
-- ============================================================================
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
INSERT INTO _v26_3_dryrun_results (category, test_name, status, evidence) SELECT 'POST_CHECK', check_name, status, detail FROM checks ORDER BY seq;


SELECT seq, category, test_name, status, evidence
FROM _v26_3_dryrun_results
ORDER BY seq;

SELECT 'HOLD' AS migration_status, 'Concurrent hierarchy, server service-role and full role/write authorization still require review' AS detail;

DO $$
DECLARE v_fails INT;
BEGIN
  SELECT count(*) INTO v_fails FROM _v26_3_dryrun_results WHERE status = 'FAIL';
  IF v_fails > 0 THEN
    RAISE EXCEPTION 'DRY_RUN_FAILED: % security/post-check assertions returned FAIL.', v_fails;
  END IF;
END $$;

ROLLBACK;
