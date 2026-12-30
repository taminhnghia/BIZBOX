-- ============================================================================
-- BIZBOX V26.2 — PRODUCTION POST-MIGRATION READ-ONLY VERIFICATION
-- ============================================================================
-- AUTHORIZATION : PREPARATION ONLY — READ-ONLY (SELECT ONLY)
-- Repository    : taminhnghia/BIZBOX
-- Canonical SHA : e17d337c4328bba1d7ffd6b7f17ba1e5f3d2626b
-- Target DB     : Supabase dknrnzxwgqkfdtscrqkv
--
-- Run this script AFTER BIZBOX_V26_2_PRODUCTION_MIGRATION_14_18.sql commits.
-- Contains ZERO DDL, ZERO DML, ZERO transaction control statements.
-- ============================================================================

-- 1. High-level schema & security summary (single-row dashboard)
WITH target_tables(name, expected_privs) AS (
  VALUES
    ('v23_business_interest_leads',   ARRAY['INSERT','SELECT','UPDATE']),
    ('v23_ecosystem_org_links',       ARRAY['INSERT','SELECT','UPDATE']),
    ('v23_ecosystem_memberships',     ARRAY['INSERT','SELECT','UPDATE']),
    ('v23_ecosystem_events',          ARRAY['INSERT','SELECT']),
    ('v24_onboarding_applications',   ARRAY['INSERT','SELECT','UPDATE']),
    ('v24_verification_documents',    ARRAY['INSERT','SELECT','UPDATE']),
    ('v24_application_audit_logs',    ARRAY['INSERT','SELECT']),
    ('v24_rfq_negotiation_events',    ARRAY['INSERT','SELECT','UPDATE']),
    ('v24_growth_crm_records',        ARRAY['INSERT','SELECT','UPDATE']),
    ('v24_ecosystem_connection_logs', ARRAY['INSERT','SELECT']),
    ('v26_business_websites',         ARRAY['INSERT','SELECT','UPDATE']),
    ('v26_website_revisions',         ARRAY['INSERT','SELECT']),
    ('v26_website_domains',           ARRAY['INSERT','SELECT','UPDATE']),
    ('v26_website_leads',             ARRAY['INSERT','SELECT','UPDATE']),
    ('v26_website_entitlements',      ARRAY['INSERT','SELECT','UPDATE']),
    ('v26_nexo_org_connections',      ARRAY['INSERT','SELECT','UPDATE']),
    ('v26_website_audit_logs',        ARRAY['INSERT','SELECT'])
),
target_fns(name) AS (
  VALUES
    ('bizbox_v25_readiness_check'),
    ('bizbox_v26_readiness_check'),
    ('v26_block_audit_mutation')
),
public_tables AS (
  SELECT count(*)::int AS total_public_tables
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relkind = 'r'
),
table_checks AS (
  SELECT
    count(*) FILTER (WHERE c.oid IS NOT NULL)::int AS new_tables_present,
    count(*) FILTER (WHERE c.relrowsecurity IS TRUE)::int AS new_tables_rls_on,
    count(*) FILTER (
      WHERE c.oid IS NOT NULL AND EXISTS (
        SELECT 1 FROM aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
         WHERE a.grantee = 0
            OR a.grantee IN (SELECT oid FROM pg_roles WHERE rolname IN ('anon','authenticated'))
      )
    )::int AS tables_with_public_anon_auth_grants,
    count(*) FILTER (
      WHERE c.oid IS NOT NULL AND (
        SELECT COALESCE(array_agg(DISTINCT a.privilege_type ORDER BY a.privilege_type), ARRAY[]::text[])
          FROM aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
         WHERE a.grantee = (SELECT oid FROM pg_roles WHERE rolname = 'service_role')
      ) = t.expected_privs
    )::int AS tables_exact_service_role_acl
  FROM target_tables t
  LEFT JOIN pg_class c
    ON c.relname = t.name
   AND c.relkind = 'r'
   AND c.relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
),
fn_checks AS (
  SELECT
    count(*) FILTER (WHERE p.oid IS NOT NULL)::int AS target_functions_present,
    count(*) FILTER (WHERE p.prosecdef IS TRUE)::int AS target_functions_secdef
  FROM target_fns f
  LEFT JOIN pg_proc p
    ON p.proname = f.name
   AND p.pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
   AND pg_get_function_identity_arguments(p.oid) = ''
),
constraint_checks AS (
  SELECT count(*)::int AS v26_2_constraints_present
    FROM pg_constraint c
   WHERE c.conname IN (
     'uq_v26_websites_id_org',
     'fk_v26_revisions_website_org',
     'fk_v26_domains_website_org',
     'fk_v26_leads_website_org',
     'chk_v26_2_independent_reviewer',
     'chk_v25_no_self_approval'
   )
),
synthetic_probe_check AS (
  SELECT (
    (SELECT count(*) FROM public.v26_website_audit_logs WHERE actor_id LIKE '%probe%' OR actor_id LIKE 'dry-run%') +
    (SELECT count(*) FROM public.v26_business_websites WHERE slug LIKE '%probe%' OR slug LIKE 'dry-run%') +
    (SELECT count(*) FROM public.v24_onboarding_applications WHERE idempotency_key LIKE 'prod-mig-%' OR idempotency_key LIKE 'dry-run-%')
  )::bigint AS synthetic_probe_rows_remaining
)
SELECT
  pt.total_public_tables,
  (pt.total_public_tables = 107) AS total_public_tables_ok,
  tc.new_tables_present,
  tc.new_tables_rls_on,
  tc.tables_with_public_anon_auth_grants,
  tc.tables_exact_service_role_acl,
  fc.target_functions_present,
  fc.target_functions_secdef,
  cc.v26_2_constraints_present,
  sp.synthetic_probe_rows_remaining,
  (
    pt.total_public_tables = 107
    AND tc.new_tables_present = 17
    AND tc.new_tables_rls_on = 17
    AND tc.tables_with_public_anon_auth_grants = 0
    AND tc.tables_exact_service_role_acl = 17
    AND fc.target_functions_present = 3
    AND fc.target_functions_secdef = 3
    AND cc.v26_2_constraints_present = 6
    AND sp.synthetic_probe_rows_remaining = 0
  ) AS all_post_checks_pass
FROM public_tables pt
CROSS JOIN table_checks tc
CROSS JOIN fn_checks fc
CROSS JOIN constraint_checks cc
CROSS JOIN synthetic_probe_check sp;

-- 2. Live catalog readiness RPC output (expected: all booleans = true, version = 26.2.0)
SELECT public.bizbox_v26_readiness_check() AS v26_2_live_readiness;

-- 3. Per-table ACL & RLS verification matrix (17 rows)
WITH target_tables(name) AS (
  VALUES
    ('v23_business_interest_leads'),('v23_ecosystem_org_links'),('v23_ecosystem_memberships'),('v23_ecosystem_events'),
    ('v24_onboarding_applications'),('v24_verification_documents'),('v24_application_audit_logs'),
    ('v24_rfq_negotiation_events'),('v24_growth_crm_records'),('v24_ecosystem_connection_logs'),
    ('v26_business_websites'),('v26_website_revisions'),('v26_website_domains'),('v26_website_leads'),
    ('v26_website_entitlements'),('v26_nexo_org_connections'),('v26_website_audit_logs')
)
SELECT
  t.name AS table_name,
  c.relrowsecurity AS rls_enabled,
  (SELECT COALESCE(array_agg(DISTINCT a.privilege_type ORDER BY a.privilege_type), ARRAY[]::text[])
     FROM aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
    WHERE a.grantee = (SELECT oid FROM pg_roles WHERE rolname = 'service_role')) AS service_role_privs,
  (SELECT COALESCE(array_agg(DISTINCT a.privilege_type ORDER BY a.privilege_type), ARRAY[]::text[])
     FROM aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
    WHERE a.grantee = 0 OR a.grantee IN (SELECT oid FROM pg_roles WHERE rolname IN ('anon','authenticated'))) AS exposed_privs
FROM target_tables t
LEFT JOIN pg_class c
  ON c.relname = t.name
 AND c.relkind = 'r'
 AND c.relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
ORDER BY t.name;

-- 4. Function EXECUTE ACL matrix (3 rows)
SELECT
  p.proname AS function_name,
  p.prosecdef AS is_security_definer,
  p.proconfig AS function_config,
  EXISTS (
    SELECT 1 FROM aclexplode(COALESCE(p.proacl, acldefault('f', p.proowner))) a
     WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE'
  ) AS public_exec,
  has_function_privilege('anon', p.oid, 'EXECUTE') AS anon_exec,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') AS auth_exec,
  has_function_privilege('service_role', p.oid, 'EXECUTE') AS service_role_exec
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname IN ('bizbox_v25_readiness_check', 'bizbox_v26_readiness_check', 'v26_block_audit_mutation')
  AND pg_get_function_identity_arguments(p.oid) = ''
ORDER BY p.proname;

-- 5. Storage bucket lock & policies for private-verification-docs
SELECT id, public, file_size_limit, allowed_mime_types
  FROM storage.buckets
 WHERE id = 'private-verification-docs';

SELECT policyname, roles, cmd
  FROM pg_policies
 WHERE schemaname = 'storage'
   AND tablename = 'objects'
   AND (COALESCE(qual, '') ILIKE '%private-verification-docs%' OR COALESCE(with_check, '') ILIKE '%private-verification-docs%')
 ORDER BY policyname;
