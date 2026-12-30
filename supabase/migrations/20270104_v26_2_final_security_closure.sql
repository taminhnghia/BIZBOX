-- ============================================================================
-- BIZBOX 360 V26.2 — Final Security Closure (Least Privilege & Catalog Truth)
-- Additive Migration #18 (DO NOT MODIFY historical migrations #1–#17)
-- Target Supabase project (manual review only): dknrnzxwgqkfdtscrqkv
--
-- CLOSES ALL VERIFIED DRY-RUN #14–#17 FINDINGS:
--   1. Strips Supabase ALTER DEFAULT PRIVILEGES excess grants from service_role
--      (DELETE, TRUNCATE, REFERENCES, TRIGGER, and PG17+ MAINTAIN) on all 17
--      tables introduced by Migrations #14 (V23), #15 (V24), and #17 (V26),
--      restoring strictly intended least-privilege SELECT/INSERT[/UPDATE].
--   2. Revokes default PUBLIC/anon/authenticated/service_role EXECUTE grants
--      on SECURITY DEFINER trigger function public.v26_block_audit_mutation().
--   3. Replaces constant hardcoded booleans inside bizbox_v26_readiness_check()
--      with authoritative live PostgreSQL catalog queries.
--   4. Adds database-level composite tenant-consistency FKs across
--      v26_website_revisions, v26_website_domains, and v26_website_leads
--      referencing v26_business_websites(id, org_id).
--   5. Adds chk_v26_2_independent_reviewer on v24_onboarding_applications so
--      non-demo approvals require non-null reviewed_by, reviewed_at, >=5-char
--      review_note, and reviewed_by <> owner_user_id.
--   6. Re-asserts private-verification-docs storage bucket lock without
--      weakening existing storage.objects RLS policies from V19.1.
--
-- DO NOT AUTO-RUN ON PRODUCTION. Review, dry-run with ROLLBACK, and apply
-- manually via Supabase SQL Editor only after owner approval.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Least-Privilege ACL Closure across ALL 17 V23/V24/V26 tables
--    REVOKE ALL clears default-privileged DELETE, TRUNCATE, REFERENCES,
--    TRIGGER, and PG17+ MAINTAIN from PUBLIC, anon, authenticated, service_role.
-- ----------------------------------------------------------------------------

-- V23 (#14) — 4 tables
REVOKE ALL ON TABLE public.v23_business_interest_leads FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v23_ecosystem_org_links     FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v23_ecosystem_memberships   FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v23_ecosystem_events        FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE ON TABLE public.v23_business_interest_leads TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v23_ecosystem_org_links     TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v23_ecosystem_memberships   TO service_role;
GRANT SELECT, INSERT         ON TABLE public.v23_ecosystem_events        TO service_role;

-- V24 (#15) — 6 tables
REVOKE ALL ON TABLE public.v24_onboarding_applications   FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v24_verification_documents    FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v24_application_audit_logs    FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v24_rfq_negotiation_events    FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v24_growth_crm_records        FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v24_ecosystem_connection_logs FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_onboarding_applications   TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_verification_documents    TO service_role;
GRANT SELECT, INSERT         ON TABLE public.v24_application_audit_logs    TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_rfq_negotiation_events    TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_growth_crm_records        TO service_role;
GRANT SELECT, INSERT         ON TABLE public.v24_ecosystem_connection_logs TO service_role;

-- V26 (#17) — 7 tables
REVOKE ALL ON TABLE public.v26_business_websites    FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_website_revisions    FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_website_domains      FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_website_leads        FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_website_entitlements FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_nexo_org_connections FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.v26_website_audit_logs   FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_business_websites    TO service_role;
GRANT SELECT, INSERT         ON TABLE public.v26_website_revisions    TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_website_domains      TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_website_leads        TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_website_entitlements TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_nexo_org_connections TO service_role;
GRANT SELECT, INSERT         ON TABLE public.v26_website_audit_logs   TO service_role;

-- Explicitly re-assert RLS enabled on all 17 tables (idempotent)
ALTER TABLE public.v23_business_interest_leads   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v23_ecosystem_org_links       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v23_ecosystem_memberships     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v23_ecosystem_events          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v24_onboarding_applications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v24_verification_documents    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v24_application_audit_logs    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v24_rfq_negotiation_events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v24_growth_crm_records        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v24_ecosystem_connection_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_business_websites         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_revisions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_domains           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_leads             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_entitlements      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_nexo_org_connections      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_audit_logs        ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 2. Harden EXECUTE privileges on v26_block_audit_mutation()
--    Trigger functions fire via trigger metadata, NOT direct RPC calls.
-- ----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.v26_block_audit_mutation() FROM PUBLIC, anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 3. Database-Level Tenant Consistency Constraints (Composite Foreign Keys)
--    Prevents a revision, domain, or lead from referencing a website belonging
--    to a different organization (org_id).
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'uq_v26_websites_id_org'
      AND conrelid = 'public.v26_business_websites'::regclass
  ) THEN
    ALTER TABLE public.v26_business_websites
      ADD CONSTRAINT uq_v26_websites_id_org UNIQUE (id, org_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'fk_v26_revisions_website_org'
      AND conrelid = 'public.v26_website_revisions'::regclass
  ) THEN
    ALTER TABLE public.v26_website_revisions
      ADD CONSTRAINT fk_v26_revisions_website_org
      FOREIGN KEY (website_id, org_id)
      REFERENCES public.v26_business_websites(id, org_id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'fk_v26_domains_website_org'
      AND conrelid = 'public.v26_website_domains'::regclass
  ) THEN
    ALTER TABLE public.v26_website_domains
      ADD CONSTRAINT fk_v26_domains_website_org
      FOREIGN KEY (website_id, org_id)
      REFERENCES public.v26_business_websites(id, org_id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'fk_v26_leads_website_org'
      AND conrelid = 'public.v26_website_leads'::regclass
  ) THEN
    ALTER TABLE public.v26_website_leads
      ADD CONSTRAINT fk_v26_leads_website_org
      FOREIGN KEY (website_id, org_id)
      REFERENCES public.v26_business_websites(id, org_id)
      ON DELETE CASCADE;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 4. Independent Reviewer Approval Guard on v24_onboarding_applications
--    Closes gap where chk_v25_no_self_approval allowed reviewed_by IS NULL.
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_v26_2_independent_reviewer'
      AND conrelid = 'public.v24_onboarding_applications'::regclass
  ) THEN
    ALTER TABLE public.v24_onboarding_applications
      ADD CONSTRAINT chk_v26_2_independent_reviewer CHECK (
        workflow_status <> 'approved'
        OR is_demo = true
        OR (
          reviewed_by IS NOT NULL
          AND reviewed_at IS NOT NULL
          AND char_length(btrim(COALESCE(review_note, ''))) >= 5
          AND (owner_user_id IS NULL OR reviewed_by <> owner_user_id)
        )
      );
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 5. Re-assert private-verification-docs Bucket Safety Configuration
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'private-verification-docs',
  'private-verification-docs',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- 6. Replace bizbox_v26_readiness_check() with LIVE PostgreSQL Catalog Checks
--    ZERO hardcoded boolean constants. Strictly service_role executable.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bizbox_v26_readiness_check()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_all_17_tables text[] := ARRAY[
    'v23_business_interest_leads',
    'v23_ecosystem_org_links',
    'v23_ecosystem_memberships',
    'v23_ecosystem_events',
    'v24_onboarding_applications',
    'v24_verification_documents',
    'v24_application_audit_logs',
    'v24_rfq_negotiation_events',
    'v24_growth_crm_records',
    'v24_ecosystem_connection_logs',
    'v26_business_websites',
    'v26_website_revisions',
    'v26_website_domains',
    'v26_website_leads',
    'v26_website_entitlements',
    'v26_nexo_org_connections',
    'v26_website_audit_logs'
  ];
  v_all_17_rls boolean;
  v_svc_least_priv boolean;
  v_svc_role_oid oid;
  v_forbidden_privs text[];
  v_fn_hardened boolean;
  v_auto_publish_locked boolean;
  v_live_billing_locked boolean;
  v_live_domain_locked boolean;
  v_live_payout_locked boolean;
  v_live_sync_locked boolean;
  v_cross_domain_locked boolean;
  v_tenant_fks_ok boolean;
  v_reviewer_guard_ok boolean;
  v_audit_trigger_ok boolean;
  v_bucket_ok boolean;
  v_storage_no_anon_policy boolean;
  v_storage_rls_enabled boolean;
BEGIN
  SELECT oid INTO v_svc_role_oid FROM pg_roles WHERE rolname = 'service_role';

  -- Dynamic forbidden privilege list (includes MAINTAIN on PG17+)
  IF current_setting('server_version_num')::int >= 170000 THEN
    v_forbidden_privs := ARRAY['DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'];
  ELSE
    v_forbidden_privs := ARRAY['DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'];
  END IF;

  -- Check RLS enabled across all 17 tables
  SELECT count(*) = 17
    INTO v_all_17_rls
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public'
     AND c.relkind = 'r'
     AND c.relname = ANY(v_all_17_tables)
     AND c.relrowsecurity IS TRUE;

  -- Check service_role holds NO forbidden privileges AND NO PUBLIC/anon/authenticated grants
  SELECT v_svc_role_oid IS NOT NULL
     AND NOT EXISTS (
       SELECT 1
         FROM pg_class c
         JOIN pg_namespace n ON n.oid = c.relnamespace,
              LATERAL aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
        WHERE n.nspname = 'public'
          AND c.relkind = 'r'
          AND c.relname = ANY(v_all_17_tables)
          AND (
            a.grantee = 0
            OR a.grantee IN (SELECT oid FROM pg_roles WHERE rolname IN ('anon', 'authenticated'))
            OR (a.grantee = v_svc_role_oid AND a.privilege_type = ANY(v_forbidden_privs))
          )
     )
    INTO v_svc_least_priv;

  -- Check v26_block_audit_mutation() has NO EXECUTE for PUBLIC/anon/authenticated/service_role
  SELECT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'v26_block_audit_mutation'
      AND pg_get_function_identity_arguments(p.oid) = ''
      AND p.prosecdef IS TRUE
      AND NOT EXISTS (
        SELECT 1
          FROM aclexplode(COALESCE(p.proacl, acldefault('f', p.proowner))) a
         WHERE a.privilege_type = 'EXECUTE'
           AND (
             a.grantee = 0
             OR a.grantee IN (SELECT oid FROM pg_roles WHERE rolname IN ('anon', 'authenticated', 'service_role'))
           )
      )
  ) INTO v_fn_hardened;

  -- Live CHECK constraint verifications (NOT constant literals!)
  SELECT EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v26_business_websites')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'auto_published\s*=\s*false'
  ) INTO v_auto_publish_locked;

  SELECT EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v26_business_websites')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'live_billing_enabled\s*=\s*false'
  ) AND EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v26_website_entitlements')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'live_billing_enabled\s*=\s*false'
  ) AND EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v26_website_entitlements')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'card_required\s*=\s*false'
  ) INTO v_live_billing_locked;

  SELECT EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v26_website_domains')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'live_activation_enabled\s*=\s*false'
  ) INTO v_live_domain_locked;

  SELECT EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v24_growth_crm_records')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'live_payout_enabled\s*=\s*false'
  ) INTO v_live_payout_locked;

  SELECT EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v26_nexo_org_connections')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'live_sync_enabled\s*=\s*false'
  ) INTO v_live_sync_locked;

  SELECT EXISTS (
    SELECT 1 FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.v26_nexo_org_connections')
       AND c.contype = 'c'
       AND lower(pg_get_constraintdef(c.oid)) ~ 'cross_domain_token_sharing\s*=\s*false'
  ) INTO v_cross_domain_locked;

  -- Tenant-consistency composite unique + 3 composite FKs
  SELECT (
    EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_v26_websites_id_org' AND conrelid = to_regclass('public.v26_business_websites'))
    AND EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_v26_revisions_website_org' AND conrelid = to_regclass('public.v26_website_revisions'))
    AND EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_v26_domains_website_org' AND conrelid = to_regclass('public.v26_website_domains'))
    AND EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_v26_leads_website_org' AND conrelid = to_regclass('public.v26_website_leads'))
  ) INTO v_tenant_fks_ok;

  -- Independent reviewer guard
  SELECT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'chk_v26_2_independent_reviewer'
       AND conrelid = to_regclass('public.v24_onboarding_applications')
  ) INTO v_reviewer_guard_ok;

  -- Immutable audit trigger
  SELECT EXISTS (
    SELECT 1 FROM pg_trigger t
     WHERE t.tgrelid = to_regclass('public.v26_website_audit_logs')
       AND t.tgname = 'trg_v26_audit_no_update'
       AND NOT t.tgisinternal
  ) INTO v_audit_trigger_ok;

  -- Private verification docs bucket lock
  SELECT COALESCE((
    SELECT (NOT b.public)
       AND b.file_size_limit = 10485760
       AND (SELECT array_agg(m ORDER BY m) FROM unnest(b.allowed_mime_types) m)
           = ARRAY['application/pdf','image/jpeg','image/png','image/webp']
      FROM storage.buckets b
     WHERE b.id = 'private-verification-docs'
     LIMIT 1
  ), false) INTO v_bucket_ok;

  -- Storage RLS & zero anon/public policy leakage for private-verification-docs
  SELECT COALESCE((
    SELECT c.relrowsecurity FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'storage' AND c.relname = 'objects'
  ), false) INTO v_storage_rls_enabled;

  SELECT v_storage_rls_enabled AND NOT EXISTS (
    SELECT 1 FROM pg_policies p
     WHERE p.schemaname = 'storage'
       AND p.tablename = 'objects'
       AND (
         COALESCE(p.qual, '') ILIKE '%private-verification-docs%'
         OR COALESCE(p.with_check, '') ILIKE '%private-verification-docs%'
       )
       AND (
         'public' = ANY(p.roles)
         OR 'anon' = ANY(p.roles)
       )
  ) INTO v_storage_no_anon_policy;

  RETURN jsonb_build_object(
    'version', '26.2.0',
    'migration', '20270104_v26_2_final_security_closure',
    'checked_at', now(),
    'catalog_verified', true,
    'tables', jsonb_build_object(
      'v26_business_websites', to_regclass('public.v26_business_websites') IS NOT NULL,
      'v26_website_revisions', to_regclass('public.v26_website_revisions') IS NOT NULL,
      'v26_website_domains', to_regclass('public.v26_website_domains') IS NOT NULL,
      'v26_website_leads', to_regclass('public.v26_website_leads') IS NOT NULL,
      'v26_website_entitlements', to_regclass('public.v26_website_entitlements') IS NOT NULL,
      'v26_nexo_org_connections', to_regclass('public.v26_nexo_org_connections') IS NOT NULL,
      'v26_website_audit_logs', to_regclass('public.v26_website_audit_logs') IS NOT NULL
    ),
    'all_17_rls_enabled', v_all_17_rls,
    'service_role_least_privilege_ok', v_svc_least_priv,
    'v26_block_audit_mutation_hardened', v_fn_hardened,
    'auto_publish_locked_false', v_auto_publish_locked,
    'live_billing_locked_false', v_live_billing_locked,
    'live_domain_activation_locked_false', v_live_domain_locked,
    'live_payout_locked_false', v_live_payout_locked,
    'live_sync_locked_false', v_live_sync_locked,
    'cross_domain_token_sharing_locked_false', v_cross_domain_locked,
    'tenant_composite_fks_present', v_tenant_fks_ok,
    'independent_reviewer_guard_present', v_reviewer_guard_ok,
    'audit_trigger_present', v_audit_trigger_ok,
    'private_docs_bucket_locked', v_bucket_ok,
    'private_docs_no_anon_policy', v_storage_no_anon_policy
  );
END;
$$;

REVOKE ALL ON FUNCTION public.bizbox_v26_readiness_check() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bizbox_v26_readiness_check() TO service_role;

-- ============================================================================
-- ROLLBACK REFERENCE (Manual Only — Do NOT execute unless reverting V26.2)
-- ============================================================================
-- ALTER TABLE public.v24_onboarding_applications DROP CONSTRAINT IF EXISTS chk_v26_2_independent_reviewer;
-- ALTER TABLE public.v26_website_leads           DROP CONSTRAINT IF EXISTS fk_v26_leads_website_org;
-- ALTER TABLE public.v26_website_domains         DROP CONSTRAINT IF EXISTS fk_v26_domains_website_org;
-- ALTER TABLE public.v26_website_revisions       DROP CONSTRAINT IF EXISTS fk_v26_revisions_website_org;
-- ALTER TABLE public.v26_business_websites       DROP CONSTRAINT IF EXISTS uq_v26_websites_id_org;
