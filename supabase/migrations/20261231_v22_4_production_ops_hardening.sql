-- =============================================================================
-- BIZBOX V22.4 — Production Operations, Least-Privilege Admin Stats & Audit RPC
-- Migration #13 (Strictly Idempotent, Least-Privilege, Zero Data Drops, Zero GRANT ALL)
-- =============================================================================

-- 1. Least-privilege explicit grants for server-side service_role only (never anon, never GRANT ALL)
GRANT SELECT ON
  public.v14_user_profiles,
  public.v14_organizations,
  public.v14_organization_memberships,
  public.v14_roles,
  public.v14_business_profiles,
  public.v14_products,
  public.v14_service_listings,
  public.v14_office_listings,
  public.v14_audit_logs,
  public.v22_contact_spheres,
  public.v22_power_teams,
  public.v22_import_batches,
  public.v22_import_rows,
  public.v22_business_claim_requests
TO service_role;

GRANT INSERT ON public.v14_audit_logs TO service_role;
GRANT INSERT, UPDATE ON
  public.v22_contact_spheres,
  public.v22_power_teams,
  public.v14_products,
  public.v14_service_listings,
  public.v14_office_listings,
  public.v14_business_profiles
TO service_role;
GRANT UPDATE ON
  public.v14_organizations,
  public.v22_business_claim_requests
TO service_role;

-- 2. Keep RLS strictly enabled on all operational tables (defense in depth)
ALTER TABLE public.v14_user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v14_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v14_organization_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v14_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v14_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_contact_spheres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_power_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_business_claim_requests ENABLE ROW LEVEL SECURITY;

-- 3. Authoritative aggregate KPI RPC for Unified Admin Command Center & Master Data Studio.
--    Callable ONLY by service_role OR verified platform_admin with MFA AAL2.
CREATE OR REPLACE FUNCTION public.v22_4_admin_overview_stats()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_role text := COALESCE(auth.role(), '');
  v_allowed boolean := false;
BEGIN
  IF v_role = 'service_role' OR current_user IN ('postgres', 'service_role') THEN
    v_allowed := true;
  ELSIF public.bizbox_is_platform_admin_aal2() THEN
    v_allowed := true;
  END IF;

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'FORBIDDEN: Platform admin with verified MFA AAL2 is required.'
      USING ERRCODE = '42501';
  END IF;

  RETURN jsonb_build_object(
    'generatedAt', NOW(),
    'organizationsTotal', (SELECT COUNT(*)::int FROM public.v14_organizations),
    'organizationsPublic', (SELECT COUNT(*)::int FROM public.v14_organizations WHERE directory_status = 'PUBLISHED'),
    'organizationsPendingReview', (SELECT COUNT(*)::int FROM public.v14_organizations WHERE directory_status = 'PENDING_PUBLISH_REVIEW'),
    'organizationsDraftPrivate', (SELECT COUNT(*)::int FROM public.v14_organizations WHERE directory_status = 'DRAFT_PRIVATE'),
    'organizationsClaimed', (SELECT COUNT(*)::int FROM public.v14_organizations WHERE claim_status = 'CLAIMED'),
    'organizationsDemo', (SELECT COUNT(*)::int FROM public.v14_organizations WHERE is_demo = true),
    'organizationsReal', (SELECT COUNT(*)::int FROM public.v14_organizations WHERE is_demo = false),
    'usersTotal', (SELECT COUNT(*)::int FROM public.v14_user_profiles),
    'membershipsActive', (SELECT COUNT(*)::int FROM public.v14_organization_memberships WHERE status = 'active'),
    'rolesTotal', (SELECT COUNT(*)::int FROM public.v14_roles),
    'productsTotal', (SELECT COUNT(*)::int FROM public.v14_products),
    'servicesTotal', (SELECT COUNT(*)::int FROM public.v14_service_listings),
    'officesTotal', (SELECT COUNT(*)::int FROM public.v14_office_listings),
    'contactSpheresTotal', (SELECT COUNT(*)::int FROM public.v22_contact_spheres WHERE is_active = true),
    'powerTeamsTotal', (SELECT COUNT(*)::int FROM public.v22_power_teams WHERE is_active = true),
    'importBatchesTotal', (SELECT COUNT(*)::int FROM public.v22_import_batches),
    'importBatchesPreview', (SELECT COUNT(*)::int FROM public.v22_import_batches WHERE status = 'PREVIEW'),
    'claimsTotal', (SELECT COUNT(*)::int FROM public.v22_business_claim_requests),
    'claimsPending', (SELECT COUNT(*)::int FROM public.v22_business_claim_requests WHERE status IN ('CLAIM_REQUESTED', 'DOCUMENT_REVIEW', 'NEEDS_INFORMATION', 'DISPUTED')),
    'auditLogsTotal', (SELECT COUNT(*)::int FROM public.v14_audit_logs)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.v22_4_admin_overview_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.v22_4_admin_overview_stats() TO authenticated, service_role;

COMMENT ON FUNCTION public.v22_4_admin_overview_stats() IS
  'BIZBOX V22.4: Returns live production counts for Unified Admin Command Center. Requires service_role or platform_admin with MFA AAL2.';
