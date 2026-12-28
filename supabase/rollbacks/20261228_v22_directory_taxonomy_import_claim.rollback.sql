-- =============================================================================
-- BIZBOX V22.0 — REVERSIBLE DISABLE / SAFE ROLLBACK GUIDE
-- File: supabase/rollbacks/20261228_v22_directory_taxonomy_import_claim.rollback.sql
--
-- SAFETY RULE:
--   Do NOT blindly DROP tables that already contain SOURCE_CHECKED_PRIVATE or
--   OWNER_APPROVED_REAL business records, claim evidence, or audit history!
--   Step 1 below safely disables public exposure and reverts pricing constraint
--   only when safe. Destructive drops are intentionally commented out for
--   explicit DBA review after exporting verified backups.
-- =============================================================================

-- 1. Immediately revoke public directory view exposure if rolling back feature
REVOKE SELECT ON public.v22_public_business_directory FROM anon, authenticated;
DROP VIEW IF EXISTS public.v22_public_business_directory;

-- 2. Pause new V22 writes cleanly without destroying any data
DROP POLICY IF EXISTS "v22_claims_insert_self" ON public.v22_business_claim_requests;
DROP POLICY IF EXISTS "v22_org_cs_write" ON public.v22_org_contact_spheres;
DROP POLICY IF EXISTS "v22_org_pt_write" ON public.v22_org_power_teams;
DROP POLICY IF EXISTS "v22_org_ind_write" ON public.v22_org_industries;
DROP POLICY IF EXISTS "v22_org_areas_write" ON public.v22_org_service_areas;

-- 3. Pre-check row counts before considering any schema drop (read-only audit)
SELECT 'v22_import_batches' AS table_name, COUNT(*) AS row_count FROM public.v22_import_batches
UNION ALL SELECT 'v22_import_rows', COUNT(*) FROM public.v22_import_rows
UNION ALL SELECT 'v22_org_source_provenance', COUNT(*) FROM public.v22_org_source_provenance
UNION ALL SELECT 'v22_proposed_business_contacts', COUNT(*) FROM public.v22_proposed_business_contacts
UNION ALL SELECT 'v22_business_claim_requests', COUNT(*) FROM public.v22_business_claim_requests
UNION ALL SELECT 'v14_organizations (SOURCE_CHECKED_PRIVATE)', COUNT(*) FROM public.v14_organizations WHERE data_classification = 'SOURCE_CHECKED_PRIVATE'
UNION ALL SELECT 'v14_products (rfq_contact)', COUNT(*) FROM public.v14_products WHERE price_mode = 'rfq_contact';

-- 4. OPTIONAL DESTRUCTIVE CLEANUP (ONLY run in clean staging/test DB after backup)
-- Uncomment manually ONLY if all counts above for real/private data are 0.
-- DROP TABLE IF EXISTS public.v22_business_claim_requests;
-- DROP TABLE IF EXISTS public.v22_media_permissions;
-- DROP TABLE IF EXISTS public.v22_catalog_suggestions;
-- DROP TABLE IF EXISTS public.v22_proposed_business_contacts;
-- DROP TABLE IF EXISTS public.v22_org_source_provenance;
-- DROP TABLE IF EXISTS public.v22_import_rows;
-- DROP TABLE IF EXISTS public.v22_import_batches;
-- DROP TABLE IF EXISTS public.v22_external_source_identities;
-- DROP TABLE IF EXISTS public.v22_org_service_areas;
-- DROP TABLE IF EXISTS public.v22_org_industries;
-- DROP TABLE IF EXISTS public.v22_org_power_teams;
-- DROP TABLE IF EXISTS public.v22_org_contact_spheres;
-- DROP TABLE IF EXISTS public.v22_power_team_industry_map;
-- DROP TABLE IF EXISTS public.v22_sphere_power_team_map;
-- DROP TABLE IF EXISTS public.v22_power_teams;
-- DROP TABLE IF EXISTS public.v22_contact_spheres;
-- DROP TABLE IF EXISTS public.v22_provinces;
