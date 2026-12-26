-- =============================================================================
-- BIZBOX 360 V19.2 — FINAL SECURITY HARDENING (SINGLE AUTHORITATIVE SQL FILE)
-- File: BIZBOX_FINAL_SECURITY.sql
--
-- RUN INSTRUCTIONS:
--   1. Open Supabase Dashboard -> SQL Editor -> New Query.
--   2. Paste this ENTIRE file and click "Run".
--   3. Review the read-only audit queries in Section 10 at the bottom.
--
-- CONFIRMED TARGET STATE:
--   - 72 public tables (ALL 72 with RLS ENABLED, ALL 72 with explicit policies)
--   - 3 Storage buckets:
--       * public-product-media       (public read, active org-prefix write)
--       * private-verification-docs  (private signed URLs, admin-only edit/delete)
--       * private-financial-docs     (private signed URLs, admin-only delete)
--
-- SAFETY GUARANTEES:
--   - 100% additive & idempotent (every CREATE POLICY has DROP POLICY IF EXISTS)
--   - ZERO DROP TABLE, ZERO TRUNCATE, ZERO DELETE data, ZERO DISABLE RLS
--   - ZERO fictional seed records inserted
--   - Live payments stay locked (no payment flags enabled in SQL)
--   - Run AFTER the 6 baseline schema migrations (already applied: 72 tables)
--
-- SECURITY FIXES INCLUDED IN V19.2:
--   1. UUID/TEXT fix on public.audit_logs (org_id::text), organizations, memberships,
--      parent_orders (UUID vs TEXT comparisons).
--   2. SECURITY DEFINER hardening with fixed search_path = '' AND explicit
--      REVOKE ALL ... FROM PUBLIC, anon before GRANT EXECUTE TO authenticated, service_role.
--   3. JWT claims strictly read server-controlled app_metadata (NEVER top-level
--      JWT "role" or client-editable "user_metadata"; NEVER app.* GUCs).
--   4. Active membership verification across v14_organization_memberships,
--      memberships, and v12_org_memberships (revoked/suspended users lose access).
--   5. Anti-privilege-escalation: blocks non-admins from self-assigning
--      platform_admin, super_admin, finance_admin, moderator, data_steward, or
--      org_admin (unless invited/approved by active org_admin or platform_admin).
--   6. Anti-tampering triggers: prevents non-admins from self-approving products,
--      self-verifying organizations/companies/brands, flipping mfa_enrolled/status,
--      or mutating audit logs.
--   7. Explicit DROP of overly broad legacy V11/V12/V12.2/V13/V14/V19.1 policies.
--   8. Sensitive internal tables (webhooks, financial ledgers, simulated funds,
--      integration configs, idempotency keys, audit logs) strictly default-deny
--      for client writes (server service_role bypasses RLS).
--   9. Path-traversal protection and ownership checks on all 3 storage buckets.
--  10. Safe read-only verification + BEGIN ... ROLLBACK cross-tenant isolation tests.
-- =============================================================================

-- =============================================================================
-- SECTION 1: HARDENED SECURITY DEFINER HELPERS + REVOKE PUBLIC/ANON EXECUTE
-- =============================================================================

CREATE OR REPLACE FUNCTION public.bizbox_jwt_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', ''),
    ''
  );
$$;

-- Reads ONLY server-controlled app_metadata.bizbox_role (NEVER top-level role or user_metadata)
CREATE OR REPLACE FUNCTION public.bizbox_current_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'bizbox_role', ''),
    NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'role', ''),
    'viewer'
  );
$$;

-- Active membership check across V14 (UUID), V2 (UUID), and V12 (TEXT) membership tables
CREATE OR REPLACE FUNCTION public.bizbox_is_active_member_of_org(p_org_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    p_org_id IS NOT NULL
    AND length(btrim(p_org_id)) > 0
    AND auth.uid() IS NOT NULL
    AND (
      EXISTS (
        SELECT 1
        FROM public.v14_organization_memberships m
        WHERE m.user_id = auth.uid()
          AND m.status = 'active'
          AND m.org_id::text = p_org_id
      )
      OR EXISTS (
        SELECT 1
        FROM public.memberships m
        WHERE m.user_id = auth.uid()
          AND m.active = TRUE
          AND m.org_id::text = p_org_id
      )
      OR EXISTS (
        SELECT 1
        FROM public.v12_org_memberships m
        JOIN public.v12_super_accounts a ON a.person_id = m.person_id
        WHERE a.auth_user_id = auth.uid()
          AND m.status = 'active'
          AND m.org_id = p_org_id
      )
    );
$$;

-- Active org admin check (for managing org members / org profile without granting platform admin)
CREATE OR REPLACE FUNCTION public.bizbox_is_active_org_admin(p_org_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    p_org_id IS NOT NULL
    AND length(btrim(p_org_id)) > 0
    AND auth.uid() IS NOT NULL
    AND (
      EXISTS (
        SELECT 1
        FROM public.v14_organization_memberships m
        WHERE m.user_id = auth.uid()
          AND m.status = 'active'
          AND m.org_id::text = p_org_id
          AND m.role_code IN ('business_owner', 'platform_admin', 'super_admin')
      )
      OR EXISTS (
        SELECT 1
        FROM public.memberships m
        WHERE m.user_id = auth.uid()
          AND m.active = TRUE
          AND m.org_id::text = p_org_id
          AND m.role_id IN ('org_admin', 'business_owner', 'platform_admin', 'super_admin')
      )
      OR EXISTS (
        SELECT 1
        FROM public.v12_org_memberships m
        JOIN public.v12_super_accounts a ON a.person_id = m.person_id
        WHERE a.auth_user_id = auth.uid()
          AND m.status = 'active'
          AND m.org_id = p_org_id
          AND m.role_code IN ('org_admin', 'platform_admin')
      )
    );
$$;

-- Returns JWT app_metadata.org_id ONLY if user holds an active membership in that org (prevents stale/revoked JWT access)
CREATE OR REPLACE FUNCTION public.bizbox_current_org_id()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT CASE
    WHEN public.bizbox_is_active_member_of_org(
      NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'org_id', '')
    )
    THEN NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'org_id', '')
    ELSE ''
  END;
$$;

-- Returns ALL active V14 organization UUIDs for the current authenticated user
CREATE OR REPLACE FUNCTION public.v14_current_user_org_ids()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT m.org_id
  FROM public.v14_organization_memberships m
  WHERE m.user_id = auth.uid()
    AND m.status = 'active';
$$;

-- Platform admin check (platform_admin / super_admin only — NOT data_steward)
CREATE OR REPLACE FUNCTION public.v14_is_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.uid() IS NOT NULL AND (
    public.bizbox_current_role() IN ('platform_admin', 'super_admin')
    OR EXISTS (
      SELECT 1
      FROM public.v14_organization_memberships m
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND m.role_code IN ('platform_admin', 'super_admin')
    )
  );
$$;

-- Finance or platform admin check
CREATE OR REPLACE FUNCTION public.v14_is_finance_or_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.uid() IS NOT NULL AND (
    public.bizbox_current_role() IN ('finance_admin', 'platform_admin', 'super_admin')
    OR EXISTS (
      SELECT 1
      FROM public.v14_organization_memberships m
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND m.role_code IN ('finance_admin', 'platform_admin', 'super_admin')
    )
  );
$$;

-- Data governance / platform admin check (for V11/V12/V12.2 catalog stewardship)
CREATE OR REPLACE FUNCTION public.bizbox_is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT auth.uid() IS NOT NULL AND (
    public.v14_is_platform_admin()
    OR (
      public.bizbox_current_role() = 'data_steward'
      AND public.bizbox_current_org_id() <> ''
    )
  );
$$;

-- Harden trigger functions with fixed search_path
CREATE OR REPLACE FUNCTION public.v14_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.v14_block_audit_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are append-only and cannot be modified or deleted.';
END;
$$;

-- Anti-tampering trigger: block non-admins from self-verifying, self-approving, or bypassing MFA/status
CREATE OR REPLACE FUNCTION public.bizbox_guard_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
DECLARE
  jwt_role TEXT := COALESCE(NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', ''), '');
BEGIN
  -- Trusted backend / SQL Editor / platform admin bypasses guard
  IF jwt_role = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin')
     OR public.v14_is_platform_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'v14_user_profiles' THEN
    IF TG_OP = 'INSERT' THEN
      NEW.mfa_enrolled := FALSE;
      NEW.status := 'active';
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.mfa_enrolled IS DISTINCT FROM OLD.mfa_enrolled
         OR NEW.status IS DISTINCT FROM OLD.status THEN
        RAISE EXCEPTION 'Forbidden: mfa_enrolled and account status are server-managed.';
      END IF;
    END IF;
  ELSIF TG_TABLE_NAME = 'v14_organizations' THEN
    IF TG_OP = 'INSERT' AND NEW.verification_status <> 'unverified' THEN
      NEW.verification_status := 'unverified';
    ELSIF TG_OP = 'UPDATE' AND NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
      RAISE EXCEPTION 'Forbidden: organization verification_status requires platform admin approval.';
    END IF;
  ELSIF TG_TABLE_NAME IN ('v14_products', 'v14_service_listings') THEN
    IF TG_OP = 'INSERT' AND NEW.moderation_status NOT IN ('draft', 'pending_review') THEN
      NEW.moderation_status := 'draft';
    ELSIF TG_OP = 'UPDATE'
          AND NEW.moderation_status IS DISTINCT FROM OLD.moderation_status
          AND NEW.moderation_status NOT IN ('draft', 'pending_review', 'archived') THEN
      RAISE EXCEPTION 'Forbidden: moderation approval requires platform admin.';
    END IF;
  ELSIF TG_TABLE_NAME = 'v14_office_listings' THEN
    IF TG_OP = 'INSERT' AND NEW.status NOT IN ('draft', 'pending_review') THEN
      NEW.status := 'draft';
    ELSIF TG_OP = 'UPDATE'
          AND NEW.status IS DISTINCT FROM OLD.status
          AND NEW.status NOT IN ('draft', 'pending_review', 'archived') THEN
      RAISE EXCEPTION 'Forbidden: office listing approval requires platform admin.';
    END IF;
  ELSIF TG_TABLE_NAME IN ('v11_companies', 'v11_factories', 'v12_org_profiles') THEN
    IF TG_OP = 'INSERT' AND NEW.verification_state NOT IN ('unverified', 'pending_review') THEN
      NEW.verification_state := 'unverified';
    ELSIF TG_OP = 'UPDATE'
          AND NEW.verification_state IS DISTINCT FROM OLD.verification_state
          AND NEW.verification_state NOT IN ('unverified', 'pending_review') THEN
      RAISE EXCEPTION 'Forbidden: verification_state approval requires platform admin.';
    END IF;
  ELSIF TG_TABLE_NAME = 'v11_brands' THEN
    IF TG_OP = 'INSERT' AND NEW.mall_verified IS TRUE THEN
      NEW.mall_verified := FALSE;
    ELSIF TG_OP = 'UPDATE' AND NEW.mall_verified IS DISTINCT FROM OLD.mall_verified THEN
      RAISE EXCEPTION 'Forbidden: mall_verified requires platform admin.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Attach privileged-column guards idempotently
DROP TRIGGER IF EXISTS trg_guard_v14_user_profiles ON public.v14_user_profiles;
CREATE TRIGGER trg_guard_v14_user_profiles
  BEFORE INSERT OR UPDATE ON public.v14_user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v14_organizations ON public.v14_organizations;
CREATE TRIGGER trg_guard_v14_organizations
  BEFORE INSERT OR UPDATE ON public.v14_organizations
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v14_products ON public.v14_products;
CREATE TRIGGER trg_guard_v14_products
  BEFORE INSERT OR UPDATE ON public.v14_products
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v14_service_listings ON public.v14_service_listings;
CREATE TRIGGER trg_guard_v14_service_listings
  BEFORE INSERT OR UPDATE ON public.v14_service_listings
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v14_office_listings ON public.v14_office_listings;
CREATE TRIGGER trg_guard_v14_office_listings
  BEFORE INSERT OR UPDATE ON public.v14_office_listings
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v11_companies ON public.v11_companies;
CREATE TRIGGER trg_guard_v11_companies
  BEFORE INSERT OR UPDATE ON public.v11_companies
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v11_factories ON public.v11_factories;
CREATE TRIGGER trg_guard_v11_factories
  BEFORE INSERT OR UPDATE ON public.v11_factories
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v11_brands ON public.v11_brands;
CREATE TRIGGER trg_guard_v11_brands
  BEFORE INSERT OR UPDATE ON public.v11_brands
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

DROP TRIGGER IF EXISTS trg_guard_v12_org_profiles ON public.v12_org_profiles;
CREATE TRIGGER trg_guard_v12_org_profiles
  BEFORE INSERT OR UPDATE ON public.v12_org_profiles
  FOR EACH ROW EXECUTE FUNCTION public.bizbox_guard_privileged_columns();

-- REVOKE default PUBLIC and anon EXECUTE on ALL SECURITY DEFINER helpers & triggers
DO $$
BEGIN
  REVOKE ALL ON FUNCTION public.bizbox_jwt_role() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.bizbox_current_role() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.bizbox_is_active_member_of_org(TEXT) FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.bizbox_is_active_org_admin(TEXT) FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.bizbox_current_org_id() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.v14_current_user_org_ids() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.v14_is_platform_admin() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.v14_is_finance_or_platform_admin() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.bizbox_is_admin() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.bizbox_guard_privileged_columns() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.v14_block_audit_mutation() FROM PUBLIC;
  REVOKE ALL ON FUNCTION public.v14_set_updated_at() FROM PUBLIC;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON FUNCTION public.bizbox_jwt_role() FROM anon;
    REVOKE ALL ON FUNCTION public.bizbox_current_role() FROM anon;
    REVOKE ALL ON FUNCTION public.bizbox_is_active_member_of_org(TEXT) FROM anon;
    REVOKE ALL ON FUNCTION public.bizbox_is_active_org_admin(TEXT) FROM anon;
    REVOKE ALL ON FUNCTION public.bizbox_current_org_id() FROM anon;
    REVOKE ALL ON FUNCTION public.v14_current_user_org_ids() FROM anon;
    REVOKE ALL ON FUNCTION public.v14_is_platform_admin() FROM anon;
    REVOKE ALL ON FUNCTION public.v14_is_finance_or_platform_admin() FROM anon;
    REVOKE ALL ON FUNCTION public.bizbox_is_admin() FROM anon;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    GRANT EXECUTE ON FUNCTION public.bizbox_jwt_role() TO authenticated;
    GRANT EXECUTE ON FUNCTION public.bizbox_current_role() TO authenticated;
    GRANT EXECUTE ON FUNCTION public.bizbox_is_active_member_of_org(TEXT) TO authenticated;
    GRANT EXECUTE ON FUNCTION public.bizbox_is_active_org_admin(TEXT) TO authenticated;
    GRANT EXECUTE ON FUNCTION public.bizbox_current_org_id() TO authenticated;
    GRANT EXECUTE ON FUNCTION public.v14_current_user_org_ids() TO authenticated;
    GRANT EXECUTE ON FUNCTION public.v14_is_platform_admin() TO authenticated;
    GRANT EXECUTE ON FUNCTION public.v14_is_finance_or_platform_admin() TO authenticated;
    GRANT EXECUTE ON FUNCTION public.bizbox_is_admin() TO authenticated;
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT EXECUTE ON FUNCTION public.bizbox_jwt_role() TO service_role;
    GRANT EXECUTE ON FUNCTION public.bizbox_current_role() TO service_role;
    GRANT EXECUTE ON FUNCTION public.bizbox_is_active_member_of_org(TEXT) TO service_role;
    GRANT EXECUTE ON FUNCTION public.bizbox_is_active_org_admin(TEXT) TO service_role;
    GRANT EXECUTE ON FUNCTION public.bizbox_current_org_id() TO service_role;
    GRANT EXECUTE ON FUNCTION public.v14_current_user_org_ids() TO service_role;
    GRANT EXECUTE ON FUNCTION public.v14_is_platform_admin() TO service_role;
    GRANT EXECUTE ON FUNCTION public.v14_is_finance_or_platform_admin() TO service_role;
    GRANT EXECUTE ON FUNCTION public.bizbox_is_admin() TO service_role;
  END IF;
END;
$$;

-- =============================================================================
-- SECTION 2: ENSURE RLS ENABLED ON ALL 72 PUBLIC TABLES (SAFE NO-OP IF ON)
-- =============================================================================
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = FALSE LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', r.tablename);
  END LOOP;
END;
$$;

-- =============================================================================
-- SECTION 3: V12 LOCALE CHECK FIX (ADD 'ko')
-- =============================================================================
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.v12_super_accounts'::regclass
      AND conname = 'v12_super_accounts_preferred_locale_check'
  ) THEN
    ALTER TABLE public.v12_super_accounts
      DROP CONSTRAINT v12_super_accounts_preferred_locale_check;
  END IF;
  ALTER TABLE public.v12_super_accounts
    ADD CONSTRAINT v12_super_accounts_preferred_locale_check
    CHECK (preferred_locale IN ('vi', 'en', 'zh', 'ja', 'ko'));
END;
$$;

-- =============================================================================
-- SECTION 4: V2 CORE TABLES (6 tables — UUID-safe casts, active membership)
-- =============================================================================

DROP POLICY IF EXISTS v2_organizations_member_select ON public.organizations;
CREATE POLICY v2_organizations_member_select ON public.organizations
  FOR SELECT TO authenticated
  USING (
    public.bizbox_is_active_member_of_org(id::text)
    OR public.v14_is_platform_admin()
  );

DROP POLICY IF EXISTS v2_organizations_admin_write ON public.organizations;
CREATE POLICY v2_organizations_admin_write ON public.organizations
  FOR ALL TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v2_memberships_self_or_org_select ON public.memberships;
CREATE POLICY v2_memberships_self_or_org_select ON public.memberships
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.bizbox_is_active_org_admin(org_id::text)
    OR public.v14_is_platform_admin()
  );

DROP POLICY IF EXISTS v2_memberships_admin_write ON public.memberships;
CREATE POLICY v2_memberships_admin_write ON public.memberships
  FOR ALL TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v2_canonical_products_public_read ON public.canonical_products;
CREATE POLICY v2_canonical_products_public_read ON public.canonical_products
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS v2_canonical_products_admin_write ON public.canonical_products;
CREATE POLICY v2_canonical_products_admin_write ON public.canonical_products
  FOR ALL TO authenticated
  USING (public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_admin());

DROP POLICY IF EXISTS v2_seller_offers_anon_read ON public.seller_offers;
CREATE POLICY v2_seller_offers_anon_read ON public.seller_offers
  FOR SELECT TO anon
  USING (active = TRUE);

DROP POLICY IF EXISTS v2_seller_offers_public_read ON public.seller_offers;
CREATE POLICY v2_seller_offers_public_read ON public.seller_offers
  FOR SELECT TO authenticated
  USING (
    active = TRUE
    OR public.bizbox_is_active_member_of_org(seller_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS v2_seller_offers_owner_write ON public.seller_offers;
CREATE POLICY v2_seller_offers_owner_write ON public.seller_offers
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_member_of_org(seller_id) OR public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(seller_id) OR public.bizbox_is_admin());

DROP POLICY IF EXISTS v2_parent_orders_member_select ON public.parent_orders;
CREATE POLICY v2_parent_orders_member_select ON public.parent_orders
  FOR SELECT TO authenticated
  USING (
    public.bizbox_is_active_member_of_org(org_id::text)
    OR public.v14_is_platform_admin()
  );

DROP POLICY IF EXISTS v2_parent_orders_member_insert ON public.parent_orders;
CREATE POLICY v2_parent_orders_member_insert ON public.parent_orders
  FOR INSERT TO authenticated
  WITH CHECK (
    (public.bizbox_is_active_member_of_org(org_id::text) AND payment_status = 'unpaid')
    OR public.v14_is_platform_admin()
  );

DROP POLICY IF EXISTS v2_parent_orders_admin_update ON public.parent_orders;
CREATE POLICY v2_parent_orders_admin_update ON public.parent_orders
  FOR UPDATE TO authenticated
  USING (public.v14_is_finance_or_platform_admin())
  WITH CHECK (public.v14_is_finance_or_platform_admin());

-- Fix V11 UUID=TEXT bug on public.audit_logs; strictly read-only for clients (server service_role writes)
DROP POLICY IF EXISTS audit_logs_read_admin_or_own ON public.audit_logs;
CREATE POLICY audit_logs_read_admin_or_own ON public.audit_logs
  FOR SELECT TO authenticated
  USING (
    public.bizbox_is_active_org_admin(org_id::text)
    OR public.v14_is_platform_admin()
  );

-- =============================================================================
-- SECTION 5: V11 TABLES (12 additional tables — drop old policies, tighten all)
-- =============================================================================

DROP POLICY IF EXISTS v11_master_domains_public_read ON public.master_data_domains;
CREATE POLICY v11_master_domains_public_read ON public.master_data_domains
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS v11_master_domains_admin_write ON public.master_data_domains;
CREATE POLICY v11_master_domains_admin_write ON public.master_data_domains
  FOR ALL TO authenticated
  USING (public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_admin());

DROP POLICY IF EXISTS v11_industry_sectors_public_read ON public.industry_sectors;
CREATE POLICY v11_industry_sectors_public_read ON public.industry_sectors
  FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS v11_industry_sectors_admin_write ON public.industry_sectors;
CREATE POLICY v11_industry_sectors_admin_write ON public.industry_sectors
  FOR ALL TO authenticated
  USING (public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_admin());

DROP POLICY IF EXISTS companies_anon_select ON public.v11_companies;
CREATE POLICY companies_anon_select ON public.v11_companies
  FOR SELECT TO anon
  USING (classification IN ('VERIFIED', 'PUBLIC_REFERENCE'));

DROP POLICY IF EXISTS companies_tenant_select ON public.v11_companies;
CREATE POLICY companies_tenant_select ON public.v11_companies
  FOR SELECT TO authenticated
  USING (
    classification IN ('VERIFIED', 'PUBLIC_REFERENCE')
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS companies_tenant_write ON public.v11_companies;
DROP POLICY IF EXISTS companies_tenant_insert ON public.v11_companies;
DROP POLICY IF EXISTS companies_tenant_update ON public.v11_companies;
DROP POLICY IF EXISTS companies_admin_delete ON public.v11_companies;
CREATE POLICY companies_tenant_insert ON public.v11_companies
  FOR INSERT TO authenticated
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());
CREATE POLICY companies_tenant_update ON public.v11_companies
  FOR UPDATE TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());
CREATE POLICY companies_admin_delete ON public.v11_companies
  FOR DELETE TO authenticated
  USING (public.v14_is_platform_admin());

DROP POLICY IF EXISTS entrepreneurs_anon_select ON public.v11_entrepreneurs;
CREATE POLICY entrepreneurs_anon_select ON public.v11_entrepreneurs
  FOR SELECT TO anon
  USING (consent_confirmed = TRUE AND classification = 'VERIFIED');

DROP POLICY IF EXISTS entrepreneurs_consent_select ON public.v11_entrepreneurs;
CREATE POLICY entrepreneurs_consent_select ON public.v11_entrepreneurs
  FOR SELECT TO authenticated
  USING (
    (consent_confirmed = TRUE AND classification = 'VERIFIED')
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS entrepreneurs_tenant_insert ON public.v11_entrepreneurs;
DROP POLICY IF EXISTS entrepreneurs_tenant_update ON public.v11_entrepreneurs;
DROP POLICY IF EXISTS entrepreneurs_admin_delete ON public.v11_entrepreneurs;
CREATE POLICY entrepreneurs_tenant_insert ON public.v11_entrepreneurs
  FOR INSERT TO authenticated
  WITH CHECK (
    (consent_confirmed = TRUE AND public.bizbox_is_active_member_of_org(org_id))
    OR public.bizbox_is_admin()
  );
CREATE POLICY entrepreneurs_tenant_update ON public.v11_entrepreneurs
  FOR UPDATE TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin())
  WITH CHECK (
    (consent_confirmed = TRUE AND public.bizbox_is_active_member_of_org(org_id))
    OR public.bizbox_is_admin()
  );
CREATE POLICY entrepreneurs_admin_delete ON public.v11_entrepreneurs
  FOR DELETE TO authenticated
  USING (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v11_brands_anon_select ON public.v11_brands;
CREATE POLICY v11_brands_anon_select ON public.v11_brands
  FOR SELECT TO anon
  USING (mall_verified = TRUE OR classification IN ('VERIFIED', 'PUBLIC_REFERENCE'));

DROP POLICY IF EXISTS v11_brands_public_or_org_select ON public.v11_brands;
CREATE POLICY v11_brands_public_or_org_select ON public.v11_brands
  FOR SELECT TO authenticated
  USING (
    mall_verified = TRUE
    OR classification IN ('VERIFIED', 'PUBLIC_REFERENCE')
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS v11_brands_org_write ON public.v11_brands;
DROP POLICY IF EXISTS v11_brands_org_insert ON public.v11_brands;
DROP POLICY IF EXISTS v11_brands_org_update ON public.v11_brands;
DROP POLICY IF EXISTS v11_brands_admin_delete ON public.v11_brands;
CREATE POLICY v11_brands_org_insert ON public.v11_brands
  FOR INSERT TO authenticated
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());
CREATE POLICY v11_brands_org_update ON public.v11_brands
  FOR UPDATE TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());
CREATE POLICY v11_brands_admin_delete ON public.v11_brands
  FOR DELETE TO authenticated
  USING (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v11_factories_anon_select ON public.v11_factories;
CREATE POLICY v11_factories_anon_select ON public.v11_factories
  FOR SELECT TO anon
  USING (verification_state = 'verified' OR classification IN ('VERIFIED', 'PUBLIC_REFERENCE'));

DROP POLICY IF EXISTS v11_factories_public_or_org_select ON public.v11_factories;
CREATE POLICY v11_factories_public_or_org_select ON public.v11_factories
  FOR SELECT TO authenticated
  USING (
    verification_state = 'verified'
    OR classification IN ('VERIFIED', 'PUBLIC_REFERENCE')
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS v11_factories_org_write ON public.v11_factories;
DROP POLICY IF EXISTS v11_factories_org_insert ON public.v11_factories;
DROP POLICY IF EXISTS v11_factories_org_update ON public.v11_factories;
DROP POLICY IF EXISTS v11_factories_admin_delete ON public.v11_factories;
CREATE POLICY v11_factories_org_insert ON public.v11_factories
  FOR INSERT TO authenticated
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());
CREATE POLICY v11_factories_org_update ON public.v11_factories
  FOR UPDATE TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());
CREATE POLICY v11_factories_admin_delete ON public.v11_factories
  FOR DELETE TO authenticated
  USING (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v11_products_anon_select ON public.v11_canonical_products;
CREATE POLICY v11_products_anon_select ON public.v11_canonical_products
  FOR SELECT TO anon
  USING (status = 'approved');

DROP POLICY IF EXISTS v11_products_public_or_admin_select ON public.v11_canonical_products;
CREATE POLICY v11_products_public_or_admin_select ON public.v11_canonical_products
  FOR SELECT TO authenticated
  USING (status = 'approved' OR public.bizbox_is_admin());

DROP POLICY IF EXISTS v11_products_admin_write ON public.v11_canonical_products;
CREATE POLICY v11_products_admin_write ON public.v11_canonical_products
  FOR ALL TO authenticated
  USING (public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_admin());

DROP POLICY IF EXISTS v11_offers_anon_select ON public.v11_supplier_offers;
CREATE POLICY v11_offers_anon_select ON public.v11_supplier_offers
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.v11_canonical_products p
      WHERE p.id = v11_supplier_offers.product_id AND p.status = 'approved'
    )
  );

DROP POLICY IF EXISTS v11_offers_public_select ON public.v11_supplier_offers;
CREATE POLICY v11_offers_public_select ON public.v11_supplier_offers
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v11_canonical_products p
      WHERE p.id = v11_supplier_offers.product_id AND p.status = 'approved'
    )
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS offers_tenant_write ON public.v11_supplier_offers;
CREATE POLICY offers_tenant_write ON public.v11_supplier_offers
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());

DROP POLICY IF EXISTS v11_services_anon_select ON public.v11_services;
CREATE POLICY v11_services_anon_select ON public.v11_services
  FOR SELECT TO anon
  USING (status = 'approved');

DROP POLICY IF EXISTS v11_services_public_select ON public.v11_services;
CREATE POLICY v11_services_public_select ON public.v11_services
  FOR SELECT TO authenticated
  USING (
    status = 'approved'
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS services_tenant_write ON public.v11_services;
CREATE POLICY services_tenant_write ON public.v11_services
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.bizbox_is_admin());

-- Internal idempotency table: admin SELECT only (service_role writes)
DROP POLICY IF EXISTS idempotency_tenant_isolation ON public.api_idempotency_keys;
DROP POLICY IF EXISTS idempotency_admin_select ON public.api_idempotency_keys;
CREATE POLICY idempotency_admin_select ON public.api_idempotency_keys
  FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin());

-- Simulated reserve ledger: finance/platform admin SELECT only (zero client writes)
DROP POLICY IF EXISTS reserve_ledger_tenant_read ON public.simulated_reserve_ledger;
CREATE POLICY reserve_ledger_tenant_read ON public.simulated_reserve_ledger
  FOR SELECT TO authenticated
  USING (
    public.bizbox_is_active_org_admin(org_id)
    OR public.v14_is_finance_or_platform_admin()
  );

DROP POLICY IF EXISTS integration_consents_tenant ON public.integration_consents;
CREATE POLICY integration_consents_tenant ON public.integration_consents
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_org_admin(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_org_admin(org_id) OR public.v14_is_platform_admin());

-- =============================================================================
-- SECTION 6: V12 TABLES (8 tables — anti-escalation & strict WITH CHECK)
-- =============================================================================

DROP POLICY IF EXISTS v12_accounts_self_or_admin ON public.v12_super_accounts;
DROP POLICY IF EXISTS v12_accounts_self_select ON public.v12_super_accounts;
DROP POLICY IF EXISTS v12_accounts_self_insert ON public.v12_super_accounts;
DROP POLICY IF EXISTS v12_accounts_self_update ON public.v12_super_accounts;
CREATE POLICY v12_accounts_self_select ON public.v12_super_accounts
  FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid() OR public.v14_is_platform_admin());
CREATE POLICY v12_accounts_self_insert ON public.v12_super_accounts
  FOR INSERT TO authenticated
  WITH CHECK (auth_user_id = auth.uid() OR public.v14_is_platform_admin());
CREATE POLICY v12_accounts_self_update ON public.v12_super_accounts
  FOR UPDATE TO authenticated
  USING (auth_user_id = auth.uid() OR public.v14_is_platform_admin())
  WITH CHECK (auth_user_id = auth.uid() OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v12_org_profiles_anon_read ON public.v12_org_profiles;
CREATE POLICY v12_org_profiles_anon_read ON public.v12_org_profiles
  FOR SELECT TO anon
  USING (verification_state = 'verified');

DROP POLICY IF EXISTS v12_org_profiles_tenant_read ON public.v12_org_profiles;
CREATE POLICY v12_org_profiles_tenant_read ON public.v12_org_profiles
  FOR SELECT TO authenticated
  USING (
    verification_state = 'verified'
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS v12_org_profiles_tenant_write ON public.v12_org_profiles;
DROP POLICY IF EXISTS v12_org_profiles_admin_insert ON public.v12_org_profiles;
DROP POLICY IF EXISTS v12_org_profiles_org_update ON public.v12_org_profiles;
CREATE POLICY v12_org_profiles_admin_insert ON public.v12_org_profiles
  FOR INSERT TO authenticated
  WITH CHECK (public.v14_is_platform_admin());
CREATE POLICY v12_org_profiles_org_update ON public.v12_org_profiles
  FOR UPDATE TO authenticated
  USING (public.bizbox_is_active_org_admin(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_org_admin(org_id) OR public.v14_is_platform_admin());

-- Memberships: ONLY active org_admin (for non-platform roles) or platform_admin!
DROP POLICY IF EXISTS v12_memberships_tenant_iso ON public.v12_org_memberships;
DROP POLICY IF EXISTS v12_memberships_tenant_select ON public.v12_org_memberships;
DROP POLICY IF EXISTS v12_memberships_tenant_write_safe ON public.v12_org_memberships;
DROP POLICY IF EXISTS v12_memberships_tenant_update_safe ON public.v12_org_memberships;
DROP POLICY IF EXISTS v12_memberships_admin_delete ON public.v12_org_memberships;
CREATE POLICY v12_memberships_tenant_select ON public.v12_org_memberships
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v12_super_accounts a
      WHERE a.person_id = v12_org_memberships.person_id AND a.auth_user_id = auth.uid()
    )
    OR public.bizbox_is_active_org_admin(org_id)
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v12_memberships_tenant_write_safe ON public.v12_org_memberships
  FOR INSERT TO authenticated
  WITH CHECK (
    public.v14_is_platform_admin()
    OR (
      public.bizbox_is_active_org_admin(org_id)
      AND role_code NOT IN ('platform_admin', 'data_steward')
      AND status IN ('invited', 'pending_approval')
    )
  );
CREATE POLICY v12_memberships_tenant_update_safe ON public.v12_org_memberships
  FOR UPDATE TO authenticated
  USING (public.bizbox_is_active_org_admin(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (
    public.v14_is_platform_admin()
    OR (
      public.bizbox_is_active_org_admin(org_id)
      AND role_code NOT IN ('platform_admin', 'data_steward')
    )
  );
CREATE POLICY v12_memberships_admin_delete ON public.v12_org_memberships
  FOR DELETE TO authenticated
  USING (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v12_invitations_tenant_iso ON public.v12_org_invitations;
CREATE POLICY v12_invitations_tenant_iso ON public.v12_org_invitations
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_org_admin(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_org_admin(org_id) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v12_workflows_tenant_iso ON public.v12_workflow_instances;
CREATE POLICY v12_workflows_tenant_iso ON public.v12_workflow_instances
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin());

-- Transaction records: read-only for org members/admin; server service_role writes
DROP POLICY IF EXISTS v12_transactions_tenant_iso ON public.v12_transaction_records;
DROP POLICY IF EXISTS v12_transactions_admin_write ON public.v12_transaction_records;
CREATE POLICY v12_transactions_tenant_iso ON public.v12_transaction_records
  FOR SELECT TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_finance_or_platform_admin());
CREATE POLICY v12_transactions_admin_write ON public.v12_transaction_records
  FOR INSERT TO authenticated
  WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v12_consents_self_or_admin ON public.v12_consent_logs;
CREATE POLICY v12_consents_self_or_admin ON public.v12_consent_logs
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v12_super_accounts a
      WHERE a.person_id = v12_consent_logs.person_id
        AND (a.auth_user_id = auth.uid() OR public.v14_is_platform_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.v12_super_accounts a
      WHERE a.person_id = v12_consent_logs.person_id
        AND (a.auth_user_id = auth.uid() OR public.v14_is_platform_admin())
    )
  );

DROP POLICY IF EXISTS v12_deletions_tenant_iso ON public.v12_account_deletion_requests;
DROP POLICY IF EXISTS v12_deletions_select ON public.v12_account_deletion_requests;
DROP POLICY IF EXISTS v12_deletions_insert ON public.v12_account_deletion_requests;
DROP POLICY IF EXISTS v12_deletions_admin_update ON public.v12_account_deletion_requests;
CREATE POLICY v12_deletions_select ON public.v12_account_deletion_requests
  FOR SELECT TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin());
CREATE POLICY v12_deletions_insert ON public.v12_account_deletion_requests
  FOR INSERT TO authenticated
  WITH CHECK (
    (public.bizbox_is_active_member_of_org(org_id) AND status = 'pending_review')
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v12_deletions_admin_update ON public.v12_account_deletion_requests
  FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- =============================================================================
-- SECTION 7: V13 & V12.2 TABLES (12 tables — remove app.* GUCs, full coverage)
-- =============================================================================

DROP POLICY IF EXISTS user_locale_prefs_self_select ON public.user_locale_preferences;
DROP POLICY IF EXISTS user_locale_prefs_self_upsert ON public.user_locale_preferences;
CREATE POLICY user_locale_prefs_self_select ON public.user_locale_preferences
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.v14_is_platform_admin());
CREATE POLICY user_locale_prefs_self_upsert ON public.user_locale_preferences
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS global_companies_anon_read ON public.global_company_profiles;
CREATE POLICY global_companies_anon_read ON public.global_company_profiles
  FOR SELECT TO anon
  USING (verification_status = 'verified');

DROP POLICY IF EXISTS global_companies_public_read ON public.global_company_profiles;
CREATE POLICY global_companies_public_read ON public.global_company_profiles
  FOR SELECT TO authenticated
  USING (
    verification_status = 'verified'
    OR (org_id IS NOT NULL AND public.bizbox_is_active_member_of_org(org_id))
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS global_companies_org_write ON public.global_company_profiles;
CREATE POLICY global_companies_org_write ON public.global_company_profiles
  FOR ALL TO authenticated
  USING (
    (org_id IS NOT NULL AND public.bizbox_is_active_org_admin(org_id))
    OR public.bizbox_is_admin()
  )
  WITH CHECK (
    (org_id IS NOT NULL AND public.bizbox_is_active_org_admin(org_id) AND verification_status <> 'verified')
    OR public.bizbox_is_admin()
  );

DROP POLICY IF EXISTS vnkr_inquiries_tenant_isolation ON public.vn_korea_inquiries;
CREATE POLICY vnkr_inquiries_tenant_isolation ON public.vn_korea_inquiries
  FOR ALL TO authenticated
  USING (
    actor_id = auth.uid()
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.v14_is_platform_admin()
  )
  WITH CHECK (
    actor_id = auth.uid()
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.v14_is_platform_admin()
  );

DROP POLICY IF EXISTS v122_rfq_org_isolation ON public.v122_commerce_rfqs;
DROP POLICY IF EXISTS v122_rfq_anon_select ON public.v122_commerce_rfqs;
DROP POLICY IF EXISTS v122_rfq_select ON public.v122_commerce_rfqs;
DROP POLICY IF EXISTS v122_rfq_write ON public.v122_commerce_rfqs;
CREATE POLICY v122_rfq_anon_select ON public.v122_commerce_rfqs
  FOR SELECT TO anon
  USING (visibility = 'public');
CREATE POLICY v122_rfq_select ON public.v122_commerce_rfqs
  FOR SELECT TO authenticated
  USING (
    visibility = 'public'
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v122_rfq_write ON public.v122_commerce_rfqs
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v122_acquisition_admin_only ON public.v122_acquisition_queue;
CREATE POLICY v122_acquisition_admin_only ON public.v122_acquisition_queue
  FOR ALL TO authenticated
  USING (public.bizbox_is_admin())
  WITH CHECK (public.bizbox_is_admin());

DROP POLICY IF EXISTS v122_referral_org_isolation ON public.v122_network_referrals;
CREATE POLICY v122_referral_org_isolation ON public.v122_network_referrals
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v122_booking_org_isolation ON public.v122_space_bookings;
CREATE POLICY v122_booking_org_isolation ON public.v122_space_bookings
  FOR ALL TO authenticated
  USING (
    public.bizbox_is_active_member_of_org(tenant_org_id)
    OR public.bizbox_is_active_member_of_org(landlord_org_id)
    OR public.v14_is_platform_admin()
  )
  WITH CHECK (
    public.bizbox_is_active_member_of_org(tenant_org_id)
    OR public.bizbox_is_active_member_of_org(landlord_org_id)
    OR public.v14_is_platform_admin()
  );

DROP POLICY IF EXISTS v122_trust_reviews_anon_select ON public.v122_trust_reviews;
DROP POLICY IF EXISTS v122_trust_reviews_select ON public.v122_trust_reviews;
DROP POLICY IF EXISTS v122_trust_reviews_insert ON public.v122_trust_reviews;
DROP POLICY IF EXISTS v122_trust_reviews_admin_moderate ON public.v122_trust_reviews;
CREATE POLICY v122_trust_reviews_anon_select ON public.v122_trust_reviews
  FOR SELECT TO anon
  USING (moderation_status = 'approved');
CREATE POLICY v122_trust_reviews_select ON public.v122_trust_reviews
  FOR SELECT TO authenticated
  USING (
    moderation_status = 'approved'
    OR public.bizbox_is_active_member_of_org(reviewer_org_id)
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v122_trust_reviews_insert ON public.v122_trust_reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    (public.bizbox_is_active_member_of_org(reviewer_org_id) AND moderation_status = 'pending')
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v122_trust_reviews_admin_moderate ON public.v122_trust_reviews
  FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v122_community_events_anon_select ON public.v122_community_events;
DROP POLICY IF EXISTS v122_community_events_select ON public.v122_community_events;
DROP POLICY IF EXISTS v122_community_events_write ON public.v122_community_events;
CREATE POLICY v122_community_events_anon_select ON public.v122_community_events
  FOR SELECT TO anon
  USING (stage IN ('published', 'ongoing', 'completed'));
CREATE POLICY v122_community_events_select ON public.v122_community_events
  FOR SELECT TO authenticated
  USING (
    stage IN ('published', 'ongoing', 'completed')
    OR public.bizbox_is_active_member_of_org(org_id)
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v122_community_events_write ON public.v122_community_events
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_member_of_org(org_id) OR public.v14_is_platform_admin());

-- Internal simulated finance & webhook idempotency tables: admin SELECT only
DROP POLICY IF EXISTS v122_sim_revenue_admin_select ON public.v122_simulated_revenue;
CREATE POLICY v122_sim_revenue_admin_select ON public.v122_simulated_revenue
  FOR SELECT TO authenticated
  USING (public.v14_is_finance_or_platform_admin());

DROP POLICY IF EXISTS v122_sim_ledgers_admin_select ON public.v122_simulated_fund_ledgers;
CREATE POLICY v122_sim_ledgers_admin_select ON public.v122_simulated_fund_ledgers
  FOR SELECT TO authenticated
  USING (public.v14_is_finance_or_platform_admin());

DROP POLICY IF EXISTS v122_webhook_idemp_admin_select ON public.v122_webhook_idempotency;
CREATE POLICY v122_webhook_idemp_admin_select ON public.v122_webhook_idempotency
  FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin());

-- =============================================================================
-- SECTION 8: V14 PRODUCTION FOUNDATION TABLES (ALL 34 tables — complete)
-- =============================================================================

-- 8.1 User Profiles (no client DELETE; trigger blocks mfa_enrolled/status tamper)
DROP POLICY IF EXISTS v14_profiles_self ON public.v14_user_profiles;
DROP POLICY IF EXISTS v14_profiles_self_select ON public.v14_user_profiles;
DROP POLICY IF EXISTS v14_profiles_self_insert ON public.v14_user_profiles;
DROP POLICY IF EXISTS v14_profiles_self_update ON public.v14_user_profiles;
CREATE POLICY v14_profiles_self_select ON public.v14_user_profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.v14_is_platform_admin());
CREATE POLICY v14_profiles_self_insert ON public.v14_user_profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id OR public.v14_is_platform_admin());
CREATE POLICY v14_profiles_self_update ON public.v14_user_profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.v14_is_platform_admin())
  WITH CHECK (auth.uid() = id OR public.v14_is_platform_admin());

-- 8.2 Organizations (only active org_admin/business_owner updates; trigger blocks self-verify)
DROP POLICY IF EXISTS v14_orgs_tenant_select ON public.v14_organizations;
DROP POLICY IF EXISTS v14_orgs_creator_insert ON public.v14_organizations;
DROP POLICY IF EXISTS v14_orgs_member_update ON public.v14_organizations;
CREATE POLICY v14_orgs_tenant_select ON public.v14_organizations
  FOR SELECT TO authenticated
  USING (id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());
CREATE POLICY v14_orgs_creator_insert ON public.v14_organizations
  FOR INSERT TO authenticated
  WITH CHECK (
    (created_by = auth.uid() AND verification_status = 'unverified')
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_orgs_member_update ON public.v14_organizations
  FOR UPDATE TO authenticated
  USING (public.bizbox_is_active_org_admin(id::text) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_org_admin(id::text) OR public.v14_is_platform_admin());

-- 8.3 Roles (public read reference catalog, admin write)
DROP POLICY IF EXISTS v14_roles_public_read ON public.v14_roles;
DROP POLICY IF EXISTS v14_roles_admin_write ON public.v14_roles;
CREATE POLICY v14_roles_public_read ON public.v14_roles
  FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY v14_roles_admin_write ON public.v14_roles
  FOR ALL TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.4 Organization Memberships (blocks self-escalation to platform/finance/moderator/active)
DROP POLICY IF EXISTS v14_memberships_tenant_select ON public.v14_organization_memberships;
DROP POLICY IF EXISTS v14_memberships_safe_insert ON public.v14_organization_memberships;
DROP POLICY IF EXISTS v14_memberships_admin_manage ON public.v14_organization_memberships;
DROP POLICY IF EXISTS v14_memberships_admin_delete ON public.v14_organization_memberships;
CREATE POLICY v14_memberships_tenant_select ON public.v14_organization_memberships
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_memberships_safe_insert ON public.v14_organization_memberships
  FOR INSERT TO authenticated
  WITH CHECK (
    public.v14_is_platform_admin()
    OR (
      user_id = auth.uid()
      AND status = 'pending_approval'
      AND role_code NOT IN ('platform_admin', 'super_admin', 'finance_admin', 'moderator', 'business_owner')
    )
    OR (
      public.bizbox_is_active_org_admin(org_id::text)
      AND status IN ('invited', 'pending_approval')
      AND role_code NOT IN ('platform_admin', 'super_admin', 'finance_admin', 'moderator')
    )
  );
CREATE POLICY v14_memberships_admin_manage ON public.v14_organization_memberships
  FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());
CREATE POLICY v14_memberships_admin_delete ON public.v14_organization_memberships
  FOR DELETE TO authenticated
  USING (public.v14_is_platform_admin());

-- 8.5 Business Profiles
DROP POLICY IF EXISTS v14_business_profiles_anon_select ON public.v14_business_profiles;
DROP POLICY IF EXISTS v14_business_profiles_select ON public.v14_business_profiles;
DROP POLICY IF EXISTS v14_business_profiles_write ON public.v14_business_profiles;
CREATE POLICY v14_business_profiles_anon_select ON public.v14_business_profiles
  FOR SELECT TO anon
  USING (public_visible = TRUE);
CREATE POLICY v14_business_profiles_select ON public.v14_business_profiles
  FOR SELECT TO authenticated
  USING (
    public_visible = TRUE
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_business_profiles_write ON public.v14_business_profiles
  FOR ALL TO authenticated
  USING (public.bizbox_is_active_org_admin(org_id::text) OR public.v14_is_platform_admin())
  WITH CHECK (public.bizbox_is_active_org_admin(org_id::text) OR public.v14_is_platform_admin());

-- 8.6 Business Verifications (private docs — org submits; ONLY platform_admin reviews/updates)
DROP POLICY IF EXISTS v14_verifications_select ON public.v14_business_verifications;
DROP POLICY IF EXISTS v14_verifications_insert ON public.v14_business_verifications;
DROP POLICY IF EXISTS v14_verifications_admin_update ON public.v14_business_verifications;
CREATE POLICY v14_verifications_select ON public.v14_business_verifications
  FOR SELECT TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());
CREATE POLICY v14_verifications_insert ON public.v14_business_verifications
  FOR INSERT TO authenticated
  WITH CHECK (
    (org_id IN (SELECT public.v14_current_user_org_ids()) AND status IN ('draft', 'pending_review'))
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_verifications_admin_update ON public.v14_business_verifications
  FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.7 Categories
DROP POLICY IF EXISTS v14_categories_anon_read ON public.v14_categories;
DROP POLICY IF EXISTS v14_categories_public_read ON public.v14_categories;
DROP POLICY IF EXISTS v14_categories_admin_write ON public.v14_categories;
CREATE POLICY v14_categories_anon_read ON public.v14_categories
  FOR SELECT TO anon
  USING (is_active = TRUE);
CREATE POLICY v14_categories_public_read ON public.v14_categories
  FOR SELECT TO authenticated
  USING (is_active = TRUE OR public.v14_is_platform_admin());
CREATE POLICY v14_categories_admin_write ON public.v14_categories
  FOR ALL TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.8 Suppliers
DROP POLICY IF EXISTS v14_suppliers_anon_select ON public.v14_suppliers;
DROP POLICY IF EXISTS v14_suppliers_select ON public.v14_suppliers;
DROP POLICY IF EXISTS v14_suppliers_write ON public.v14_suppliers;
CREATE POLICY v14_suppliers_anon_select ON public.v14_suppliers
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.v14_business_profiles bp
      WHERE bp.org_id = v14_suppliers.org_id AND bp.public_visible = TRUE
    )
    OR EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.supplier_id = v14_suppliers.id AND p.moderation_status = 'approved'
    )
  );
CREATE POLICY v14_suppliers_select ON public.v14_suppliers
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v14_business_profiles bp
      WHERE bp.org_id = v14_suppliers.org_id AND bp.public_visible = TRUE
    )
    OR EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.supplier_id = v14_suppliers.id AND p.moderation_status = 'approved'
    )
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_suppliers_write ON public.v14_suppliers
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.9 Products (trigger guards moderation_status against self-approval)
DROP POLICY IF EXISTS v14_products_anon_select ON public.v14_products;
DROP POLICY IF EXISTS v14_products_public_or_tenant ON public.v14_products;
DROP POLICY IF EXISTS v14_products_tenant_write ON public.v14_products;
CREATE POLICY v14_products_anon_select ON public.v14_products
  FOR SELECT TO anon
  USING (moderation_status = 'approved');
CREATE POLICY v14_products_public_or_tenant ON public.v14_products
  FOR SELECT TO authenticated
  USING (
    moderation_status = 'approved'
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_products_tenant_write ON public.v14_products
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.10 Product Variants
DROP POLICY IF EXISTS v14_variants_anon_select ON public.v14_product_variants;
DROP POLICY IF EXISTS v14_variants_select ON public.v14_product_variants;
DROP POLICY IF EXISTS v14_variants_write ON public.v14_product_variants;
CREATE POLICY v14_variants_anon_select ON public.v14_product_variants
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.id = v14_product_variants.product_id AND p.moderation_status = 'approved'
    )
  );
CREATE POLICY v14_variants_select ON public.v14_product_variants
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v14_products p
      WHERE p.id = v14_product_variants.product_id AND p.moderation_status = 'approved'
    )
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_variants_write ON public.v14_product_variants
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.11 Inventory (strictly tenant-private)
DROP POLICY IF EXISTS v14_inventory_tenant ON public.v14_inventory;
CREATE POLICY v14_inventory_tenant ON public.v14_inventory
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.12 Service Listings (trigger guards moderation_status)
DROP POLICY IF EXISTS v14_services_anon_select ON public.v14_service_listings;
DROP POLICY IF EXISTS v14_services_select ON public.v14_service_listings;
DROP POLICY IF EXISTS v14_services_write ON public.v14_service_listings;
CREATE POLICY v14_services_anon_select ON public.v14_service_listings
  FOR SELECT TO anon
  USING (moderation_status = 'approved');
CREATE POLICY v14_services_select ON public.v14_service_listings
  FOR SELECT TO authenticated
  USING (
    moderation_status = 'approved'
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_services_write ON public.v14_service_listings
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.13 Office Listings (trigger guards status)
DROP POLICY IF EXISTS v14_offices_anon_select ON public.v14_office_listings;
DROP POLICY IF EXISTS v14_offices_select ON public.v14_office_listings;
DROP POLICY IF EXISTS v14_offices_write ON public.v14_office_listings;
CREATE POLICY v14_offices_anon_select ON public.v14_office_listings
  FOR SELECT TO anon
  USING (status = 'available');
CREATE POLICY v14_offices_select ON public.v14_office_listings
  FOR SELECT TO authenticated
  USING (
    status = 'available'
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_offices_write ON public.v14_office_listings
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.14 Bookings (tenant inserts in 'requested' only)
DROP POLICY IF EXISTS v14_bookings_select ON public.v14_bookings;
DROP POLICY IF EXISTS v14_bookings_insert ON public.v14_bookings;
DROP POLICY IF EXISTS v14_bookings_update ON public.v14_bookings;
CREATE POLICY v14_bookings_select ON public.v14_bookings
  FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR broker_org_id IN (SELECT public.v14_current_user_org_ids())
    OR EXISTS (
      SELECT 1 FROM public.v14_office_listings ol
      WHERE ol.id = v14_bookings.office_listing_id AND ol.org_id IN (SELECT public.v14_current_user_org_ids())
    )
    OR EXISTS (
      SELECT 1 FROM public.v14_service_listings sl
      WHERE sl.id = v14_bookings.service_listing_id AND sl.org_id IN (SELECT public.v14_current_user_org_ids())
    )
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_bookings_insert ON public.v14_bookings
  FOR INSERT TO authenticated
  WITH CHECK (
    (org_id IN (SELECT public.v14_current_user_org_ids()) AND status = 'requested')
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_bookings_update ON public.v14_bookings
  FOR UPDATE TO authenticated
  USING (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR broker_org_id IN (SELECT public.v14_current_user_org_ids())
    OR EXISTS (
      SELECT 1 FROM public.v14_office_listings ol
      WHERE ol.id = v14_bookings.office_listing_id AND ol.org_id IN (SELECT public.v14_current_user_org_ids())
    )
    OR public.v14_is_platform_admin()
  )
  WITH CHECK (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR broker_org_id IN (SELECT public.v14_current_user_org_ids())
    OR EXISTS (
      SELECT 1 FROM public.v14_office_listings ol
      WHERE ol.id = v14_bookings.office_listing_id AND ol.org_id IN (SELECT public.v14_current_user_org_ids())
    )
    OR public.v14_is_platform_admin()
  );

-- 8.15 Procurement Requests
DROP POLICY IF EXISTS v14_rfq_anon_select ON public.v14_procurement_requests;
DROP POLICY IF EXISTS v14_rfq_select ON public.v14_procurement_requests;
DROP POLICY IF EXISTS v14_rfq_write ON public.v14_procurement_requests;
CREATE POLICY v14_rfq_anon_select ON public.v14_procurement_requests
  FOR SELECT TO anon
  USING (visibility = 'public');
CREATE POLICY v14_rfq_select ON public.v14_procurement_requests
  FOR SELECT TO authenticated
  USING (
    visibility = 'public'
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_rfq_write ON public.v14_procurement_requests
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.16 Quotations
DROP POLICY IF EXISTS v14_quotations_select ON public.v14_quotations;
DROP POLICY IF EXISTS v14_quotations_supplier_insert ON public.v14_quotations;
DROP POLICY IF EXISTS v14_quotations_supplier_update ON public.v14_quotations;
CREATE POLICY v14_quotations_select ON public.v14_quotations
  FOR SELECT TO authenticated
  USING (
    buyer_org_id IN (SELECT public.v14_current_user_org_ids())
    OR supplier_org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_quotations_supplier_insert ON public.v14_quotations
  FOR INSERT TO authenticated
  WITH CHECK (
    (supplier_org_id IN (SELECT public.v14_current_user_org_ids()) AND status IN ('draft', 'submitted'))
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_quotations_supplier_update ON public.v14_quotations
  FOR UPDATE TO authenticated
  USING (
    (supplier_org_id IN (SELECT public.v14_current_user_org_ids()) AND status IN ('draft', 'submitted', 'revised'))
    OR public.v14_is_platform_admin()
  )
  WITH CHECK (
    (supplier_org_id IN (SELECT public.v14_current_user_org_ids()) AND status IN ('draft', 'submitted', 'revised'))
    OR public.v14_is_platform_admin()
  );

-- 8.17 Orders (ZERO client UPDATE/DELETE — payment status transitions strictly server/admin)
DROP POLICY IF EXISTS v14_orders_tenant ON public.v14_orders;
DROP POLICY IF EXISTS v14_orders_buyer_insert ON public.v14_orders;
CREATE POLICY v14_orders_tenant ON public.v14_orders
  FOR SELECT TO authenticated
  USING (
    buyer_org_id IN (SELECT public.v14_current_user_org_ids())
    OR seller_org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_finance_or_platform_admin()
  );
CREATE POLICY v14_orders_buyer_insert ON public.v14_orders
  FOR INSERT TO authenticated
  WITH CHECK (
    (buyer_org_id IN (SELECT public.v14_current_user_org_ids()) AND status IN ('draft', 'pending_approval', 'pending_payment'))
    OR public.v14_is_platform_admin()
  );

-- 8.18 Order Items (INSERT strictly tied to own unpaid/draft order)
DROP POLICY IF EXISTS v14_order_items_select ON public.v14_order_items;
DROP POLICY IF EXISTS v14_order_items_insert ON public.v14_order_items;
CREATE POLICY v14_order_items_select ON public.v14_order_items
  FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR EXISTS (
      SELECT 1 FROM public.v14_orders o
      WHERE o.id = v14_order_items.order_id
        AND (o.buyer_org_id IN (SELECT public.v14_current_user_org_ids()) OR o.seller_org_id IN (SELECT public.v14_current_user_org_ids()))
    )
    OR public.v14_is_finance_or_platform_admin()
  );
CREATE POLICY v14_order_items_insert ON public.v14_order_items
  FOR INSERT TO authenticated
  WITH CHECK (
    public.v14_is_platform_admin()
    OR (
      org_id IN (SELECT public.v14_current_user_org_ids())
      AND EXISTS (
        SELECT 1 FROM public.v14_orders o
        WHERE o.id = v14_order_items.order_id
          AND o.buyer_org_id IN (SELECT public.v14_current_user_org_ids())
          AND o.status IN ('draft', 'pending_approval', 'pending_payment')
      )
    )
  );

-- 8.19 Payments (STRICT: read-only for owning org / finance admin; ZERO client writes)
DROP POLICY IF EXISTS v14_payments_tenant ON public.v14_payments;
CREATE POLICY v14_payments_tenant ON public.v14_payments
  FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_finance_or_platform_admin()
  );

-- 8.20 Refund Records (org requests only; finance/platform admin approves)
DROP POLICY IF EXISTS v14_refunds_select ON public.v14_refund_records;
DROP POLICY IF EXISTS v14_refunds_request_insert ON public.v14_refund_records;
DROP POLICY IF EXISTS v14_refunds_admin_update ON public.v14_refund_records;
CREATE POLICY v14_refunds_select ON public.v14_refund_records
  FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_finance_or_platform_admin()
  );
CREATE POLICY v14_refunds_request_insert ON public.v14_refund_records
  FOR INSERT TO authenticated
  WITH CHECK (
    (org_id IN (SELECT public.v14_current_user_org_ids()) AND status = 'requested')
    OR public.v14_is_finance_or_platform_admin()
  );
CREATE POLICY v14_refunds_admin_update ON public.v14_refund_records
  FOR UPDATE TO authenticated
  USING (public.v14_is_finance_or_platform_admin())
  WITH CHECK (public.v14_is_finance_or_platform_admin());

-- 8.21 Membership Plans
DROP POLICY IF EXISTS v14_plans_anon_read ON public.v14_membership_plans;
DROP POLICY IF EXISTS v14_plans_public_read ON public.v14_membership_plans;
DROP POLICY IF EXISTS v14_plans_admin_write ON public.v14_membership_plans;
CREATE POLICY v14_plans_anon_read ON public.v14_membership_plans
  FOR SELECT TO anon
  USING (is_active = TRUE);
CREATE POLICY v14_plans_public_read ON public.v14_membership_plans
  FOR SELECT TO authenticated
  USING (is_active = TRUE OR public.v14_is_platform_admin());
CREATE POLICY v14_plans_admin_write ON public.v14_membership_plans
  FOR ALL TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.22 Subscriptions (tenant read, server/admin write only)
DROP POLICY IF EXISTS v14_subscriptions_select ON public.v14_subscriptions;
CREATE POLICY v14_subscriptions_select ON public.v14_subscriptions
  FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_finance_or_platform_admin()
  );

-- 8.23 Commissions (tenant read, finance/platform admin write only)
DROP POLICY IF EXISTS v14_commissions_select ON public.v14_commissions;
CREATE POLICY v14_commissions_select ON public.v14_commissions
  FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_finance_or_platform_admin()
  );

-- 8.24 Financial Ledgers (STRICT: finance/platform admin SELECT only; ZERO client writes)
DROP POLICY IF EXISTS v14_financial_ledgers_admin_select ON public.v14_financial_ledgers;
CREATE POLICY v14_financial_ledgers_admin_select ON public.v14_financial_ledgers
  FOR SELECT TO authenticated
  USING (public.v14_is_finance_or_platform_admin());

-- 8.25 Community Events
DROP POLICY IF EXISTS v14_events_anon_select ON public.v14_community_events;
DROP POLICY IF EXISTS v14_events_select ON public.v14_community_events;
DROP POLICY IF EXISTS v14_events_write ON public.v14_community_events;
CREATE POLICY v14_events_anon_select ON public.v14_community_events
  FOR SELECT TO anon
  USING (status IN ('published', 'ongoing', 'completed'));
CREATE POLICY v14_events_select ON public.v14_community_events
  FOR SELECT TO authenticated
  USING (
    status IN ('published', 'ongoing', 'completed')
    OR org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_events_write ON public.v14_community_events
  FOR ALL TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

-- 8.26 Event Registrations (users cannot self-mark 'checked_in')
DROP POLICY IF EXISTS v14_event_regs_select ON public.v14_event_registrations;
DROP POLICY IF EXISTS v14_event_regs_self_write ON public.v14_event_registrations;
DROP POLICY IF EXISTS v14_event_regs_self_insert ON public.v14_event_registrations;
DROP POLICY IF EXISTS v14_event_regs_self_cancel ON public.v14_event_registrations;
DROP POLICY IF EXISTS v14_event_regs_organizer_checkin ON public.v14_event_registrations;
CREATE POLICY v14_event_regs_select ON public.v14_event_registrations
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.v14_community_events e
      WHERE e.id = v14_event_registrations.event_id AND e.org_id IN (SELECT public.v14_current_user_org_ids())
    )
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_event_regs_self_insert ON public.v14_event_registrations
  FOR INSERT TO authenticated
  WITH CHECK (
    (user_id = auth.uid() AND status IN ('registered', 'waitlisted'))
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_event_regs_self_cancel ON public.v14_event_registrations
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND status = 'cancelled');
CREATE POLICY v14_event_regs_organizer_checkin ON public.v14_event_registrations
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.v14_community_events e
      WHERE e.id = v14_event_registrations.event_id AND e.org_id IN (SELECT public.v14_current_user_org_ids())
    )
    OR public.v14_is_platform_admin()
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.v14_community_events e
      WHERE e.id = v14_event_registrations.event_id AND e.org_id IN (SELECT public.v14_current_user_org_ids())
    )
    OR public.v14_is_platform_admin()
  );

-- 8.27 Reviews (author submits pending; admin moderates)
DROP POLICY IF EXISTS v14_reviews_anon_select ON public.v14_reviews;
DROP POLICY IF EXISTS v14_reviews_select ON public.v14_reviews;
DROP POLICY IF EXISTS v14_reviews_insert ON public.v14_reviews;
DROP POLICY IF EXISTS v14_reviews_admin_moderate ON public.v14_reviews;
CREATE POLICY v14_reviews_anon_select ON public.v14_reviews
  FOR SELECT TO anon
  USING (moderation_status = 'approved');
CREATE POLICY v14_reviews_select ON public.v14_reviews
  FOR SELECT TO authenticated
  USING (
    moderation_status = 'approved'
    OR author_org_id IN (SELECT public.v14_current_user_org_ids())
    OR target_org_id IN (SELECT public.v14_current_user_org_ids())
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_reviews_insert ON public.v14_reviews
  FOR INSERT TO authenticated
  WITH CHECK (
    (author_org_id IN (SELECT public.v14_current_user_org_ids()) AND moderation_status = 'pending')
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_reviews_admin_moderate ON public.v14_reviews
  FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.28 Trust Evidence (org submits; ONLY platform_admin updates/verifies)
DROP POLICY IF EXISTS v14_trust_evidence_select ON public.v14_trust_evidence;
DROP POLICY IF EXISTS v14_trust_evidence_insert ON public.v14_trust_evidence;
DROP POLICY IF EXISTS v14_trust_evidence_admin_update ON public.v14_trust_evidence;
CREATE POLICY v14_trust_evidence_select ON public.v14_trust_evidence
  FOR SELECT TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());
CREATE POLICY v14_trust_evidence_insert ON public.v14_trust_evidence
  FOR INSERT TO authenticated
  WITH CHECK (
    (org_id IN (SELECT public.v14_current_user_org_ids()) AND status = 'pending_review')
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_trust_evidence_admin_update ON public.v14_trust_evidence
  FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.29 Appeals (org submits; ONLY platform_admin resolves)
DROP POLICY IF EXISTS v14_appeals_select ON public.v14_appeals;
DROP POLICY IF EXISTS v14_appeals_insert ON public.v14_appeals;
DROP POLICY IF EXISTS v14_appeals_admin_update ON public.v14_appeals;
CREATE POLICY v14_appeals_select ON public.v14_appeals
  FOR SELECT TO authenticated
  USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());
CREATE POLICY v14_appeals_insert ON public.v14_appeals
  FOR INSERT TO authenticated
  WITH CHECK (
    (org_id IN (SELECT public.v14_current_user_org_ids()) AND status = 'open')
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_appeals_admin_update ON public.v14_appeals
  FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.30 Notifications (NO client INSERT/DELETE — server creates notifications)
DROP POLICY IF EXISTS v14_notifications_self ON public.v14_notifications;
DROP POLICY IF EXISTS v14_notifications_self_select ON public.v14_notifications;
DROP POLICY IF EXISTS v14_notifications_self_read_update ON public.v14_notifications;
CREATE POLICY v14_notifications_self_select ON public.v14_notifications
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR (user_id IS NULL AND public.bizbox_is_active_org_admin(org_id::text))
    OR public.v14_is_platform_admin()
  );
CREATE POLICY v14_notifications_self_read_update ON public.v14_notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.v14_is_platform_admin())
  WITH CHECK (user_id = auth.uid() OR public.v14_is_platform_admin());

-- 8.31 Audit Logs (append-only, read by active org_admin or platform_admin; service_role writes)
DROP POLICY IF EXISTS v14_audit_admin_read ON public.v14_audit_logs;
CREATE POLICY v14_audit_admin_read ON public.v14_audit_logs
  FOR SELECT TO authenticated
  USING (
    public.v14_is_platform_admin()
    OR public.bizbox_is_active_org_admin(org_id::text)
  );

-- 8.32 Integration Configurations (platform_admin only; metadata only — no secrets)
DROP POLICY IF EXISTS v14_integrations_admin_only ON public.v14_integration_configurations;
CREATE POLICY v14_integrations_admin_only ON public.v14_integration_configurations
  FOR ALL TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- 8.33 Webhook Events (STRICT: platform_admin SELECT only; ZERO client writes)
DROP POLICY IF EXISTS v14_webhooks_admin_only ON public.v14_webhook_events;
CREATE POLICY v14_webhooks_admin_only ON public.v14_webhook_events
  FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin());

-- 8.34 Translation Records (public read catalog, platform_admin write)
DROP POLICY IF EXISTS v14_translations_public_read ON public.v14_translation_records;
DROP POLICY IF EXISTS v14_translations_admin_write ON public.v14_translation_records;
CREATE POLICY v14_translations_public_read ON public.v14_translation_records
  FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY v14_translations_admin_write ON public.v14_translation_records
  FOR ALL TO authenticated
  USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

-- =============================================================================
-- SECTION 9: STORAGE.OBJECTS RLS (EXACT 3 BUCKETS + PATH-TRAVERSAL PROTECTION)
--   Path convention: <org_id>/<category>/<filename>
-- =============================================================================

-- 9.1 public-product-media (public read; active org member writes own <org_id>/ prefix)
DROP POLICY IF EXISTS storage_public_media_read ON storage.objects;
DROP POLICY IF EXISTS storage_public_media_insert ON storage.objects;
DROP POLICY IF EXISTS storage_public_media_update ON storage.objects;
DROP POLICY IF EXISTS storage_public_media_delete ON storage.objects;

CREATE POLICY storage_public_media_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'public-product-media');

CREATE POLICY storage_public_media_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'public-product-media'
    AND name NOT LIKE '%..%'
    AND name NOT LIKE '/%'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_platform_admin()
    )
  );

CREATE POLICY storage_public_media_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'public-product-media'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_platform_admin()
    )
  )
  WITH CHECK (
    bucket_id = 'public-product-media'
    AND name NOT LIKE '%..%'
    AND name NOT LIKE '/%'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_platform_admin()
    )
  );

CREATE POLICY storage_public_media_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'public-product-media'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_platform_admin()
    )
  );

-- 9.2 private-verification-docs (STRICT private — signed URLs; UPDATE/DELETE admin-only for audit retention)
DROP POLICY IF EXISTS storage_private_verif_select ON storage.objects;
DROP POLICY IF EXISTS storage_private_verif_insert ON storage.objects;
DROP POLICY IF EXISTS storage_private_verif_delete ON storage.objects;

CREATE POLICY storage_private_verif_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-verification-docs'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_platform_admin()
    )
  );

CREATE POLICY storage_private_verif_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'private-verification-docs'
    AND name NOT LIKE '%..%'
    AND name NOT LIKE '/%'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_platform_admin()
    )
  );

CREATE POLICY storage_private_verif_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'private-verification-docs'
    AND public.v14_is_platform_admin()
  );

-- 9.3 private-financial-docs (STRICT private — signed URLs; DELETE admin-only for financial retention)
DROP POLICY IF EXISTS storage_private_fin_select ON storage.objects;
DROP POLICY IF EXISTS storage_private_fin_insert ON storage.objects;
DROP POLICY IF EXISTS storage_private_fin_delete ON storage.objects;

CREATE POLICY storage_private_fin_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-financial-docs'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_finance_or_platform_admin()
    )
  );

CREATE POLICY storage_private_fin_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'private-financial-docs'
    AND name NOT LIKE '%..%'
    AND name NOT LIKE '/%'
    AND (
      public.bizbox_is_active_member_of_org((storage.foldername(name))[1])
      OR public.v14_is_finance_or_platform_admin()
    )
  );

CREATE POLICY storage_private_fin_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'private-financial-docs'
    AND public.v14_is_platform_admin()
  );

-- =============================================================================
-- SECTION 10: READ-ONLY VERIFICATION & CROSS-TENANT ISOLATION DRY-RUN
--   Uncomment and run in Supabase SQL Editor AFTER running Sections 1-9.
-- =============================================================================
-- (A) Must return 0 rows (ZERO public tables with RLS ON and 0 policies):
-- SELECT t.tablename
-- FROM pg_tables t
-- LEFT JOIN pg_policies p ON p.schemaname = t.schemaname AND p.tablename = t.tablename
-- WHERE t.schemaname = 'public' AND t.rowsecurity = TRUE
-- GROUP BY t.tablename
-- HAVING COUNT(p.policyname) = 0
-- ORDER BY t.tablename;
--
-- (B) Must return 0 rows (ZERO public tables with RLS OFF):
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = FALSE;
--
-- (C) Confirm anon has NO EXECUTE privilege on SECURITY DEFINER helpers:
-- SELECT p.proname,
--        has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_can_exec,
--        has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_can_exec
-- FROM pg_proc p
-- JOIN pg_namespace n ON n.oid = p.pronamespace
-- WHERE n.nspname = 'public'
--   AND p.proname IN (
--     'bizbox_jwt_role',
--     'bizbox_current_role',
--     'bizbox_is_active_member_of_org',
--     'bizbox_is_active_org_admin',
--     'bizbox_current_org_id',
--     'v14_current_user_org_ids',
--     'v14_is_platform_admin',
--     'v14_is_finance_or_platform_admin',
--     'bizbox_is_admin'
--   )
-- ORDER BY p.proname;
--
-- (C2) Must return 0 rows (ZERO anon/public policies calling ANY revoked helper function):
-- SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
-- FROM pg_policies
-- WHERE schemaname IN ('public', 'storage')
--   AND ('anon' = ANY(roles) OR 'public' = ANY(roles))
--   AND (
--     COALESCE(qual, '') ~* '(bizbox_jwt_role|bizbox_current_role|bizbox_is_active_member_of_org|bizbox_is_active_org_admin|bizbox_current_org_id|v14_current_user_org_ids|v14_is_platform_admin|v14_is_finance_or_platform_admin|bizbox_is_admin)\s*\('
--     OR COALESCE(with_check, '') ~* '(bizbox_jwt_role|bizbox_current_role|bizbox_is_active_member_of_org|bizbox_is_active_org_admin|bizbox_current_org_id|v14_current_user_org_ids|v14_is_platform_admin|v14_is_finance_or_platform_admin|bizbox_is_admin)\s*\('
--   )
-- ORDER BY schemaname, tablename, policyname;
--
-- (D) Unauthenticated guest (anon) public catalog smoke test (ROLLBACK — zero persisted changes):
-- BEGIN;
--   SET LOCAL ROLE anon;
--   SELECT COUNT(*) AS anon_canonical_products FROM public.canonical_products;
--   SELECT COUNT(*) AS anon_v14_categories FROM public.v14_categories;
--   SELECT COUNT(*) AS anon_v14_products FROM public.v14_products;
--   SELECT COUNT(*) AS anon_v14_product_variants FROM public.v14_product_variants;
--   SELECT COUNT(*) AS anon_v14_suppliers FROM public.v14_suppliers;
--   SELECT COUNT(*) AS anon_v14_service_listings FROM public.v14_service_listings;
--   SELECT COUNT(*) AS anon_v14_office_listings FROM public.v14_office_listings;
--   SELECT COUNT(*) AS anon_v14_membership_plans FROM public.v14_membership_plans;
--   SELECT COUNT(*) AS anon_v14_business_profiles FROM public.v14_business_profiles;
--   SELECT COUNT(*) AS anon_v14_community_events FROM public.v14_community_events;
--   SELECT COUNT(*) AS anon_v14_reviews FROM public.v14_reviews;
--   SELECT COUNT(*) AS anon_v14_roles FROM public.v14_roles;
--   SELECT COUNT(*) AS anon_v14_translations FROM public.v14_translation_records;
--   SELECT COUNT(*) AS anon_v11_companies FROM public.v11_companies;
--   SELECT COUNT(*) AS anon_v11_brands FROM public.v11_brands;
--   SELECT COUNT(*) AS anon_v11_factories FROM public.v11_factories;
--   SELECT COUNT(*) AS anon_v11_products FROM public.v11_canonical_products;
--   SELECT COUNT(*) AS anon_v11_offers FROM public.v11_supplier_offers;
--   SELECT COUNT(*) AS anon_v11_services FROM public.v11_services;
--   SELECT COUNT(*) AS anon_v122_rfqs FROM public.v122_commerce_rfqs;
--   SELECT COUNT(*) AS anon_v122_reviews FROM public.v122_trust_reviews;
--   SELECT COUNT(*) AS anon_v122_events FROM public.v122_community_events;
--   SELECT COUNT(*) AS anon_private_orgs_must_be_0 FROM public.v14_organizations;
--   SELECT COUNT(*) AS anon_private_orders_must_be_0 FROM public.v14_orders;
--   SELECT COUNT(*) AS anon_private_payments_must_be_0 FROM public.v14_payments;
--   SELECT COUNT(*) AS anon_private_ledgers_must_be_0 FROM public.v14_financial_ledgers;
--   SELECT COUNT(*) AS anon_private_webhooks_must_be_0 FROM public.v14_webhook_events;
--   SELECT COUNT(*) AS anon_private_audit_must_be_0 FROM public.audit_logs;
-- ROLLBACK;
--
-- (E) Two-organization cross-tenant isolation dry-run (ROLLBACK — zero persisted changes):
-- BEGIN;
--   INSERT INTO public.v14_organizations (id, slug, legal_name, org_type)
--   VALUES
--     ('11111111-1111-1111-1111-111111111111', 'test-org-a-rollback', 'Test Org A', 'business'),
--     ('22222222-2222-2222-2222-222222222222', 'test-org-b-rollback', 'Test Org B', 'business');
--   INSERT INTO public.v14_inventory (org_id, product_id, warehouse_code, quantity_on_hand)
--   SELECT '22222222-2222-2222-2222-222222222222', id, 'B-ONLY', 99
--   FROM public.v14_products LIMIT 1;
--   SET LOCAL ROLE authenticated;
--   SELECT set_config('request.jwt.claims', '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","role":"authenticated","app_metadata":{"org_id":"11111111-1111-1111-1111-111111111111","bizbox_role":"business_buyer"}}', TRUE);
--   SELECT COUNT(*) AS org_a_sees_org_b_record_must_be_0 FROM public.v14_organizations WHERE id = '22222222-2222-2222-2222-222222222222';
--   SELECT COUNT(*) AS org_a_sees_org_b_inventory_must_be_0 FROM public.v14_inventory WHERE org_id = '22222222-2222-2222-2222-222222222222';
--   SELECT COUNT(*) AS org_a_sees_webhooks_must_be_0 FROM public.v14_webhook_events;
--   SELECT COUNT(*) AS org_a_sees_ledgers_must_be_0 FROM public.v14_financial_ledgers;
--   SELECT COUNT(*) AS audit_logs_no_uuid_text_error FROM public.audit_logs;
-- ROLLBACK;
