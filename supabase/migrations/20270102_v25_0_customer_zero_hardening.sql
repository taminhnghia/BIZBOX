-- ============================================================================
-- BIZBOX 360 V25.0 — Customer Zero & Final Production Hardening
-- Migration #16 (Additive, Idempotent, Least Privilege, RLS Enforced)
--
-- IMPORTANT:
--   - Does NOT drop, alter destructively, truncate, or delete any existing row.
--   - Does NOT modify or overwrite real ROAR Coffee / Pilot / Production data.
--   - Does NOT enable payments, commissions, payouts, or commercial flags.
--   - Proposed for manual review, backup, dry-run & execution by TIM on existing
--     Supabase project dknrnzxwgqkfdtscrqkv (never auto-applied).
-- ============================================================================

-- 1. Enforce private storage bucket configuration (including image/webp parity)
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

-- 2. Prevent duplicate APPROVED real onboarding records sharing the same normalized tax ID
CREATE UNIQUE INDEX IF NOT EXISTS idx_v25_onboarding_unique_approved_tax
  ON public.v24_onboarding_applications (normalized_tax_id)
  WHERE is_demo = false
    AND is_claim_request = false
    AND normalized_tax_id IS NOT NULL
    AND workflow_status = 'approved';

-- 3. Database-level defense-in-depth: block self-approval of onboarding applications
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'chk_v25_no_self_approval'
      AND conrelid = 'public.v24_onboarding_applications'::regclass
  ) THEN
    ALTER TABLE public.v24_onboarding_applications
      ADD CONSTRAINT chk_v25_no_self_approval CHECK (
        workflow_status <> 'approved'
        OR reviewed_by IS NULL
        OR owner_user_id IS NULL
        OR reviewed_by <> owner_user_id
      );
  END IF;
END $$;

-- 4. Performance indexes for Customer Zero & Admin Command Center review queries
CREATE INDEX IF NOT EXISTS idx_v25_onboarding_claim_queue
  ON public.v24_onboarding_applications (is_claim_request, workflow_status, updated_at DESC)
  WHERE is_demo = false AND is_claim_request = true;

CREATE INDEX IF NOT EXISTS idx_v25_docs_owner_created
  ON public.v24_verification_documents (owner_user_id, created_at DESC)
  WHERE is_demo = false;

-- 5. Safe readiness probe RPC (service_role ONLY, zero PII, zero secrets)
CREATE OR REPLACE FUNCTION public.bizbox_v25_readiness_check()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT jsonb_build_object(
    'version', '25.0.0',
    'checked_at', now(),
    'tables', jsonb_build_object(
      'v24_onboarding_applications', to_regclass('public.v24_onboarding_applications') IS NOT NULL,
      'v24_verification_documents', to_regclass('public.v24_verification_documents') IS NOT NULL,
      'v24_application_audit_logs', to_regclass('public.v24_application_audit_logs') IS NOT NULL,
      'v24_rfq_negotiation_events', to_regclass('public.v24_rfq_negotiation_events') IS NOT NULL,
      'v24_growth_crm_records', to_regclass('public.v24_growth_crm_records') IS NOT NULL,
      'v24_ecosystem_connection_logs', to_regclass('public.v24_ecosystem_connection_logs') IS NOT NULL
    ),
    'rls_enabled', (
      SELECT jsonb_object_agg(c.relname, c.relrowsecurity)
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relname IN (
          'v24_onboarding_applications',
          'v24_verification_documents',
          'v24_application_audit_logs',
          'v24_rfq_negotiation_events',
          'v24_growth_crm_records',
          'v24_ecosystem_connection_logs'
        )
    ),
    'private_docs_bucket_private', COALESCE(
      (SELECT NOT public FROM storage.buckets WHERE id = 'private-verification-docs' LIMIT 1),
      false
    ),
    'self_approval_guard_present', EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conname = 'chk_v25_no_self_approval'
        AND conrelid = 'public.v24_onboarding_applications'::regclass
    )
  );
$$;

REVOKE ALL ON FUNCTION public.bizbox_v25_readiness_check() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.bizbox_v25_readiness_check() FROM anon;
REVOKE ALL ON FUNCTION public.bizbox_v25_readiness_check() FROM authenticated;
GRANT EXECUTE ON FUNCTION public.bizbox_v25_readiness_check() TO service_role;
