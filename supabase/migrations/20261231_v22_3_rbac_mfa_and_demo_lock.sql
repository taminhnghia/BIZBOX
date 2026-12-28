-- =============================================================================
-- BIZBOX V22.3.1 — Non-Destructive Identity, RBAC, MFA (AAL2) & Privileged RPC Hardening
-- Migration #12 (Strictly Idempotent, Zero Data Drops, Zero Demo Deletes)
-- Fix V22.3.1: Use actual v14_roles columns (name_vi, name_en, requires_mfa) instead of nonexistent display_name.
-- =============================================================================

-- 1. Check whether the authenticated caller is an active platform administrator
--    WITH verified MFA assurance level AAL2 in the signed Supabase JWT.
CREATE OR REPLACE FUNCTION public.bizbox_is_platform_admin_aal2()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT (
    auth.uid() IS NOT NULL
    AND COALESCE(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    AND EXISTS (
      SELECT 1
      FROM public.v14_organization_memberships m
      JOIN public.v14_organizations o ON o.id = m.org_id
      WHERE m.user_id = auth.uid()
        AND m.status = 'active'
        AND m.role_code IN ('super_admin', 'platform_admin')
        AND o.slug = 'bizbox-platform'
    )
  );
$$;

-- 2. Return strictly the authenticated caller's own profile, active memberships,
--    organization metadata, role permissions, AAL level, and platform admin flag.
--    Never accepts a user_id parameter — scoped exclusively to auth.uid().
CREATE OR REPLACE FUNCTION public.v22_3_get_my_identity()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_aal text := COALESCE(auth.jwt() ->> 'aal', 'aal1');
  v_profile jsonb;
  v_memberships jsonb;
  v_is_platform_admin boolean := false;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object(
      'authenticated', false,
      'error', 'AUTH_REQUIRED'
    );
  END IF;

  SELECT to_jsonb(p.*)
  INTO v_profile
  FROM (
    SELECT id, email, full_name, phone, avatar_url, preferred_locale, country_code, time_zone, status
    FROM public.v14_user_profiles
    WHERE id = v_uid
    LIMIT 1
  ) p;

  SELECT COALESCE(jsonb_agg(row_obj ORDER BY row_obj->>'org_slug' NULLS LAST), '[]'::jsonb)
  INTO v_memberships
  FROM (
    SELECT jsonb_build_object(
      'id', m.id,
      'org_id', m.org_id,
      'user_id', m.user_id,
      'role_code', m.role_code,
      'status', m.status,
      'org_slug', o.slug,
      'organization', jsonb_build_object(
        'id', o.id,
        'slug', o.slug,
        'legal_name', o.legal_name,
        'trading_name', o.trading_name,
        'tax_id', o.tax_id,
        'country_code', o.country_code,
        'org_type', o.org_type,
        'verification_status', o.verification_status,
        'default_currency', o.default_currency
      ),
      'role', jsonb_build_object(
        'code', r.code,
        'name_vi', r.name_vi,
        'name_en', r.name_en,
        'scope', r.scope,
        'requires_mfa', COALESCE(r.requires_mfa, false),
        'permissions', COALESCE(r.permissions, '[]'::jsonb)
      )
    ) AS row_obj
    FROM public.v14_organization_memberships m
    LEFT JOIN public.v14_organizations o ON o.id = m.org_id
    LEFT JOIN public.v14_roles r ON r.code = m.role_code
    WHERE m.user_id = v_uid
      AND m.status = 'active'
  ) sub;

  SELECT EXISTS (
    SELECT 1
    FROM public.v14_organization_memberships m
    JOIN public.v14_organizations o ON o.id = m.org_id
    WHERE m.user_id = v_uid
      AND m.status = 'active'
      AND m.role_code IN ('super_admin', 'platform_admin')
      AND o.slug = 'bizbox-platform'
  )
  INTO v_is_platform_admin;

  RETURN jsonb_build_object(
    'authenticated', true,
    'user_id', v_uid,
    'aal', v_aal,
    'is_platform_admin', v_is_platform_admin,
    'mfa_required_for_admin', v_is_platform_admin,
    'mfa_satisfied', (NOT v_is_platform_admin OR v_aal = 'aal2'),
    'profile', COALESCE(v_profile, 'null'::jsonb),
    'memberships', v_memberships
  );
END;
$$;

-- 3. Lock down execution privileges — revoke anon from all identity & admin RPCs.
REVOKE ALL ON FUNCTION public.bizbox_is_platform_admin_aal2() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bizbox_is_platform_admin_aal2() TO authenticated;

REVOKE ALL ON FUNCTION public.v22_3_get_my_identity() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.v22_3_get_my_identity() TO authenticated;

DO $$
BEGIN
  IF to_regprocedure('public.bizbox_preview_demo_reset()') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.bizbox_preview_demo_reset() FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.bizbox_preview_demo_reset() TO service_role';
  END IF;
  IF to_regprocedure('public.bizbox_execute_demo_reset(text, jsonb)') IS NOT NULL THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.bizbox_execute_demo_reset(text, jsonb) FROM PUBLIC, anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.bizbox_execute_demo_reset(text, jsonb) TO service_role';
  END IF;
END;
$$;

COMMENT ON FUNCTION public.bizbox_is_platform_admin_aal2() IS
  'BIZBOX V22.3.1: True only for active super_admin/platform_admin on bizbox-platform with verified JWT aal2.';
COMMENT ON FUNCTION public.v22_3_get_my_identity() IS
  'BIZBOX V22.3.1: Returns strictly auth.uid() profile, active memberships, localized role metadata (name_vi/name_en/requires_mfa), permissions, and MFA AAL status.';
