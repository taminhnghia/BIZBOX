-- =============================================================================
-- BIZBOX V22.2 — READ-ONLY ATOMIC DATABASE HEALTH & SCHEMA PROBE RPC
-- File: supabase/migrations/20261230_v22_2_health_probe_rpc.sql
--
-- SAFETY:
--   1. 100% read-only, additive, idempotent. Zero data mutations or drops.
--   2. Executes real SELECT 1 and checks required V14 / V22.0 / V22.1 structures.
--   3. Revoked from PUBLIC, anon, and authenticated; callable strictly by
--      server-side service_role only (no metadata leakage to guests).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.v22_2_health_probe()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_one INTEGER := 0;
  v_has_v14_orgs BOOLEAN := FALSE;
  v_has_v22_dir BOOLEAN := FALSE;
  v_has_v22_batches BOOLEAN := FALSE;
  v_has_v22_1_search BOOLEAN := FALSE;
BEGIN
  SELECT 1 INTO v_one;

  SELECT to_regclass('public.v14_organizations') IS NOT NULL INTO v_has_v14_orgs;
  SELECT to_regclass('public.v22_public_business_directory') IS NOT NULL INTO v_has_v22_dir;
  SELECT to_regclass('public.v22_import_batches') IS NOT NULL INTO v_has_v22_batches;
  SELECT EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'v22_1_search_public_directory'
  ) INTO v_has_v22_1_search;

  RETURN jsonb_build_object(
    'selectOne', (v_one = 1),
    'checks', jsonb_build_object(
      'selectOne', (v_one = 1),
      'v14Organizations', v_has_v14_orgs,
      'v22PublicDirectory', v_has_v22_dir,
      'v22ImportBatches', v_has_v22_batches,
      'v22_1SearchRpc', v_has_v22_1_search
    ),
    'checkedAt', NOW()
  );
END;
$$;

REVOKE ALL ON FUNCTION public.v22_2_health_probe() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.v22_2_health_probe() TO service_role;
