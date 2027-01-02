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
