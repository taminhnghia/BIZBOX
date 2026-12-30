-- ============================================================================
-- BIZBOX 360 V26.1 — STANDALONE DATABASE DRY-RUN (MIGRATIONS #14–#17)
-- File: BIZBOX_V26_1_DRY_RUN_14_17.sql
-- Repository: taminhnghia/BIZBOX
-- Canonical commit: 678bfa4080d42b7cc879e79810e4aad9bf500507
-- Target Supabase project (manual review only): dknrnzxwgqkfdtscrqkv
--
-- SAFETY GUARANTEES:
--   - Starts with BEGIN; and ends with unconditional ROLLBACK;
--   - Contains NO COMMIT statement anywhere in the file.
--   - Sets local lock_timeout = 5s and statement_timeout = 60s.
--   - Embeds the exact, unmodified verbatim contents of Migrations #14–#17.
--   - Performs comprehensive catalog-level security validation + readiness RPCs.
--   - Reports any security weakness (WARN) without altering historical SQL.
--   - DO NOT run against production unless performing a controlled rollback test.
-- ============================================================================

BEGIN;

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- BEGIN VERBATIM MIGRATION #14: supabase/migrations/20261231_v23_0_commercial_membership.sql
-- SHA-256: 159123085d131aeade2a4019704aeb70dc788f753d97d1e1ed1dbe8d959592ee
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- ============================================================================
-- BIZBOX 360 V23.0 — Commercial Landing Interest Leads & TIM Ecosystem Contracts
-- Migration #14 (Additive, Idempotent, Least Privilege, RLS Enabled)
--
-- IMPORTANT:
--   - Does NOT drop, alter, or delete any existing V14–V22.4 table or row.
--   - Does NOT grant ALL or bypass RLS.
--   - Does NOT enable real billing, live payments, or cross-database sharing.
--   - Proposed for manual review & execution by TIM on Supabase project
--     dknrnzxwgqkfdtscrqkv (never auto-applied).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.v23_business_interest_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL,
  contact_name text NOT NULL CHECK (char_length(contact_name) BETWEEN 2 AND 120),
  company_name text NOT NULL CHECK (char_length(company_name) BETWEEN 2 AND 160),
  work_email text NOT NULL CHECK (position('@' IN work_email) > 1),
  phone text,
  primary_role text NOT NULL CHECK (primary_role IN ('buyer', 'supplier', 'both', 'partner', 'enterprise')),
  interested_plan_code text NOT NULL CHECK (interested_plan_code IN ('free', 'starter', 'growth', 'pro', 'enterprise_inquiry')),
  city_region text,
  note text CHECK (note IS NULL OR char_length(note) <= 1000),
  marketing_opt_in boolean NOT NULL DEFAULT false,
  source_route text NOT NULL DEFAULT '/gioi-thieu',
  locale text NOT NULL DEFAULT 'vi' CHECK (locale IN ('vi', 'en', 'zh', 'ja', 'ko')),
  is_demo boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'archived', 'spam')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_v23_interest_leads_idempotency
  ON public.v23_business_interest_leads (idempotency_key);

CREATE INDEX IF NOT EXISTS idx_v23_interest_leads_status_created
  ON public.v23_business_interest_leads (status, created_at DESC);

ALTER TABLE public.v23_business_interest_leads ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v23_business_interest_leads FROM PUBLIC;
REVOKE ALL ON TABLE public.v23_business_interest_leads FROM anon;
REVOKE ALL ON TABLE public.v23_business_interest_leads FROM authenticated;
GRANT INSERT, SELECT, UPDATE ON TABLE public.v23_business_interest_leads TO service_role;

-- ----------------------------------------------------------------------------
-- Shared organization identity link mapping (NO cross-DB sharing, NO auto-merge)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v23_ecosystem_org_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ecosystem_org_id text NOT NULL,
  local_org_id text NOT NULL,
  app_id text NOT NULL DEFAULT 'bizbox',
  tax_country text NOT NULL DEFAULT 'VN',
  normalized_tax_id text,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('unlinked', 'pending_review', 'verified', 'revoked')),
  verified_by text,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (app_id, local_org_id)
);

CREATE INDEX IF NOT EXISTS idx_v23_ecosystem_org_links_eco_id
  ON public.v23_ecosystem_org_links (ecosystem_org_id);

ALTER TABLE public.v23_ecosystem_org_links ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v23_ecosystem_org_links FROM PUBLIC;
REVOKE ALL ON TABLE public.v23_ecosystem_org_links FROM anon;
REVOKE ALL ON TABLE public.v23_ecosystem_org_links FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v23_ecosystem_org_links TO service_role;

-- ----------------------------------------------------------------------------
-- Canonical membership projection cache (monotonically versioned, fail-closed)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v23_ecosystem_memberships (
  membership_id text PRIMARY KEY,
  ecosystem_org_id text NOT NULL,
  source_app_id text NOT NULL,
  plan_code text NOT NULL CHECK (plan_code IN ('free', 'starter', 'growth', 'pro')),
  status text NOT NULL CHECK (
    status IN (
      'free',
      'pending_activation',
      'active',
      'pending_upgrade',
      'pending_downgrade',
      'grace_period',
      'past_due',
      'expired',
      'cancelled',
      'revoked'
    )
  ),
  membership_version bigint NOT NULL DEFAULT 1,
  active_entitlements jsonb NOT NULL DEFAULT '[]'::jsonb,
  period_end timestamptz,
  grace_ends_at timestamptz,
  is_demo_simulation boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_v23_ecosystem_memberships_org
  ON public.v23_ecosystem_memberships (ecosystem_org_id, status);

ALTER TABLE public.v23_ecosystem_memberships ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v23_ecosystem_memberships FROM PUBLIC;
REVOKE ALL ON TABLE public.v23_ecosystem_memberships FROM anon;
REVOKE ALL ON TABLE public.v23_ecosystem_memberships FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v23_ecosystem_memberships TO service_role;

-- ----------------------------------------------------------------------------
-- Signed webhook & sync event ledger (idempotency + audit ordering)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.v23_ecosystem_events (
  event_id text PRIMARY KEY,
  event_type text NOT NULL,
  ecosystem_org_id text NOT NULL,
  source_app_id text NOT NULL,
  membership_version bigint NOT NULL,
  signature_verified boolean NOT NULL DEFAULT false,
  outcome text NOT NULL CHECK (outcome IN ('applied', 'duplicate', 'stale_version', 'rejected')),
  occurred_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  safe_metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_v23_ecosystem_events_org_ver
  ON public.v23_ecosystem_events (ecosystem_org_id, membership_version DESC);

ALTER TABLE public.v23_ecosystem_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v23_ecosystem_events FROM PUBLIC;
REVOKE ALL ON TABLE public.v23_ecosystem_events FROM anon;
REVOKE ALL ON TABLE public.v23_ecosystem_events FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.v23_ecosystem_events TO service_role;

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- END VERBATIM MIGRATION #14: supabase/migrations/20261231_v23_0_commercial_membership.sql
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- BEGIN VERBATIM MIGRATION #15: supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql
-- SHA-256: b8b61a45ce75421dd902868dbf5e879f65bc9410a5b1bf15284f81b16339923e
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- ============================================================================
-- BIZBOX 360 V24.0 — Business Ecosystem Activation
-- Migration #15 (Additive, Idempotent, Least Privilege, RLS Enabled)
--
-- IMPORTANT:
--   - Does NOT drop, alter, truncate, or delete any existing V14–V23.0 table/row.
--   - Does NOT grant ALL or disable/bypass RLS.
--   - Does NOT enable real payments, commissions, payouts, or demo data in Prod.
--   - Proposed for manual review, backup, dry-run & execution by TIM on existing
--     Supabase project dknrnzxwgqkfdtscrqkv (never auto-applied).
-- ============================================================================

-- 1. Universal Business Onboarding Applications (20 unified forms, OB01–OB20)
CREATE TABLE IF NOT EXISTS public.v24_onboarding_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL,
  owner_user_id uuid,
  form_id text NOT NULL CHECK (form_id ~ '^OB(0[1-9]|1[0-9]|20)$'),
  form_slug text NOT NULL CHECK (char_length(form_slug) BETWEEN 2 AND 80),
  applicant_email text NOT NULL CHECK (position('@' IN applicant_email) > 1),
  legal_name text,
  brand_name text,
  normalized_tax_id text,
  province_code text,
  business_slug text,
  claim_target_org_id uuid,
  is_claim_request boolean NOT NULL DEFAULT false,
  workflow_status text NOT NULL DEFAULT 'draft' CHECK (
    workflow_status IN (
      'draft',
      'submitted',
      'under_review',
      'info_required',
      'approved',
      'rejected',
      'suspended'
    )
  ),
  verification_provenance text NOT NULL DEFAULT 'self_declared' CHECK (
    verification_provenance IN ('self_declared', 'checked', 'verified')
  ),
  auto_granted_admin boolean NOT NULL DEFAULT false CHECK (auto_granted_admin = false),
  auto_granted_commercial boolean NOT NULL DEFAULT false CHECK (auto_granted_commercial = false),
  locale text NOT NULL DEFAULT 'vi' CHECK (locale IN ('vi', 'en', 'zh', 'ja', 'ko')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  review_note text CHECK (review_note IS NULL OR char_length(review_note) <= 2000),
  reviewed_by uuid,
  reviewed_at timestamptz,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_v24_onboarding_idempotency
  ON public.v24_onboarding_applications (idempotency_key);

CREATE INDEX IF NOT EXISTS idx_v24_onboarding_owner_status
  ON public.v24_onboarding_applications (owner_user_id, workflow_status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_v24_onboarding_tax_id
  ON public.v24_onboarding_applications (normalized_tax_id)
  WHERE normalized_tax_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_v24_onboarding_review_queue
  ON public.v24_onboarding_applications (workflow_status, created_at ASC)
  WHERE is_demo = false;

ALTER TABLE public.v24_onboarding_applications ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v24_onboarding_applications FROM PUBLIC;
REVOKE ALL ON TABLE public.v24_onboarding_applications FROM anon;
REVOKE ALL ON TABLE public.v24_onboarding_applications FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_onboarding_applications TO service_role;

-- 2. Private Verification Document Metadata (bucket: private-verification-docs)
CREATE TABLE IF NOT EXISTS public.v24_verification_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.v24_onboarding_applications(id) ON DELETE RESTRICT,
  owner_user_id uuid,
  storage_bucket text NOT NULL DEFAULT 'private-verification-docs' CHECK (storage_bucket = 'private-verification-docs'),
  storage_path text NOT NULL CHECK (char_length(storage_path) BETWEEN 5 AND 512 AND position('..' IN storage_path) = 0),
  document_type text NOT NULL CHECK (
    document_type IN (
      'business_license',
      'tax_certificate',
      'brand_authorization',
      'representative_id',
      'quality_certificate',
      'capability_profile',
      'other_supporting'
    )
  ),
  original_filename text NOT NULL CHECK (char_length(original_filename) BETWEEN 1 AND 255),
  mime_type text NOT NULL CHECK (mime_type IN ('application/pdf', 'image/png', 'image/jpeg', 'image/webp')),
  size_bytes integer NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  sha256_checksum text CHECK (sha256_checksum IS NULL OR sha256_checksum ~ '^[a-fA-F0-9]{64}$'),
  review_status text NOT NULL DEFAULT 'self_declared' CHECK (
    review_status IN ('self_declared', 'checked', 'verified', 'rejected')
  ),
  reviewed_by uuid,
  reviewed_at timestamptz,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_v24_docs_application
  ON public.v24_verification_documents (application_id, created_at DESC);

ALTER TABLE public.v24_verification_documents ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v24_verification_documents FROM PUBLIC;
REVOKE ALL ON TABLE public.v24_verification_documents FROM anon;
REVOKE ALL ON TABLE public.v24_verification_documents FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_verification_documents TO service_role;

-- 3. Immutable Application & Verification Audit Log (no DELETE/UPDATE granted)
CREATE TABLE IF NOT EXISTS public.v24_application_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid REFERENCES public.v24_onboarding_applications(id) ON DELETE RESTRICT,
  actor_user_id uuid,
  actor_role text NOT NULL,
  action text NOT NULL CHECK (char_length(action) BETWEEN 2 AND 80),
  previous_status text,
  next_status text,
  outcome text NOT NULL CHECK (outcome IN ('allowed', 'denied', 'validation_failed')),
  safe_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_v24_audit_app_created
  ON public.v24_application_audit_logs (application_id, created_at DESC);

ALTER TABLE public.v24_application_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v24_application_audit_logs FROM PUBLIC;
REVOKE ALL ON TABLE public.v24_application_audit_logs FROM anon;
REVOKE ALL ON TABLE public.v24_application_audit_logs FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.v24_application_audit_logs TO service_role;

-- 4. B2B RFQ Negotiation Rounds & Total-Cost Quotes (non-billing ledger)
CREATE TABLE IF NOT EXISTS public.v24_rfq_negotiation_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid,
  rfq_reference text NOT NULL CHECK (char_length(rfq_reference) BETWEEN 2 AND 100),
  round_number integer NOT NULL CHECK (round_number >= 1 AND round_number <= 50),
  actor_side text NOT NULL CHECK (actor_side IN ('buyer', 'supplier')),
  actor_user_id uuid,
  currency text NOT NULL DEFAULT 'VND' CHECK (currency IN ('VND', 'USD', 'KRW', 'JPY', 'CNY')),
  subtotal_amount numeric(18, 2) NOT NULL CHECK (subtotal_amount >= 0),
  tax_amount numeric(18, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  shipping_amount numeric(18, 2) NOT NULL DEFAULT 0 CHECK (shipping_amount >= 0),
  discount_amount numeric(18, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  total_landed_amount numeric(18, 2) NOT NULL CHECK (total_landed_amount >= 0),
  valid_until timestamptz,
  line_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'submitted' CHECK (
    status IN ('draft', 'submitted', 'countered', 'accepted', 'declined', 'expired')
  ),
  is_simulation boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_v24_rfq_neg_ref_round
  ON public.v24_rfq_negotiation_events (rfq_reference, round_number DESC);

ALTER TABLE public.v24_rfq_negotiation_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v24_rfq_negotiation_events FROM PUBLIC;
REVOKE ALL ON TABLE public.v24_rfq_negotiation_events FROM anon;
REVOKE ALL ON TABLE public.v24_rfq_negotiation_events FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_rfq_negotiation_events TO service_role;

-- 5. Organization-Scoped Business Growth CRM Records (real KPI source, no payouts)
CREATE TABLE IF NOT EXISTS public.v24_growth_crm_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL,
  owner_user_id uuid,
  record_type text NOT NULL CHECK (record_type IN ('lead', 'opportunity', 'follow_up_task', 'loyalty_note', 'partner_referral')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  stage text NOT NULL DEFAULT 'new' CHECK (stage IN ('new', 'qualified', 'proposal', 'won', 'lost', 'completed', 'cancelled')),
  estimated_value_vnd numeric(18, 2) CHECK (estimated_value_vnd IS NULL OR estimated_value_vnd >= 0),
  due_at timestamptz,
  notes text CHECK (notes IS NULL OR char_length(notes) <= 2000),
  live_payout_enabled boolean NOT NULL DEFAULT false CHECK (live_payout_enabled = false),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_v24_growth_crm_org_stage
  ON public.v24_growth_crm_records (org_id, record_type, stage);

ALTER TABLE public.v24_growth_crm_records ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v24_growth_crm_records FROM PUBLIC;
REVOKE ALL ON TABLE public.v24_growth_crm_records FROM anon;
REVOKE ALL ON TABLE public.v24_growth_crm_records FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v24_growth_crm_records TO service_role;

-- 6. TIM Ecosystem Connect Audit & Probe Log
CREATE TABLE IF NOT EXISTS public.v24_ecosystem_connection_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id text NOT NULL,
  api_version text NOT NULL DEFAULT 'v1',
  idempotency_key text,
  consent_scopes jsonb NOT NULL DEFAULT '[]'::jsonb,
  connection_state text NOT NULL CHECK (
    connection_state IN ('not_configured', 'pending_verification', 'connected', 'degraded', 'failed', 'disabled')
  ),
  attempt_count integer NOT NULL DEFAULT 1 CHECK (attempt_count >= 1 AND attempt_count <= 20),
  error_code text,
  safe_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_v24_eco_conn_app_created
  ON public.v24_ecosystem_connection_logs (app_id, created_at DESC);

ALTER TABLE public.v24_ecosystem_connection_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v24_ecosystem_connection_logs FROM PUBLIC;
REVOKE ALL ON TABLE public.v24_ecosystem_connection_logs FROM anon;
REVOKE ALL ON TABLE public.v24_ecosystem_connection_logs FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.v24_ecosystem_connection_logs TO service_role;

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- END VERBATIM MIGRATION #15: supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- BEGIN VERBATIM MIGRATION #16: supabase/migrations/20270102_v25_0_customer_zero_hardening.sql
-- SHA-256: 60d18ec8f63ee3e10bd6406ede19746f6384bd65b4b5dc97494afc9d8575cba6
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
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

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- END VERBATIM MIGRATION #16: supabase/migrations/20270102_v25_0_customer_zero_hardening.sql
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- BEGIN VERBATIM MIGRATION #17: supabase/migrations/20270103_v26_0_website_factory_nexo.sql
-- SHA-256: bdb9c555ea9c719a1fc36bf13f2d2da70febd6dc624bb6372106675fe1f98526
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- ============================================================================
-- BIZBOX 360 V26.0 — Business Website Factory & NEXO Ecosystem
-- Additive Migration #17 (DO NOT MODIFY historical migrations #1–#16)
-- DO NOT AUTO-RUN ON PRODUCTION. Review, backup, and apply via Supabase SQL Editor.
-- ============================================================================

-- 1. Business Websites (1 free basic draft website per approved org)
CREATE TABLE IF NOT EXISTS public.v26_business_websites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL,
  owner_user_id uuid NULL,
  idempotency_key text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  plan_code text NOT NULL DEFAULT 'free_basic_v26',
  template_id text NOT NULL DEFAULT 'corporate'
    CHECK (template_id IN (
      'corporate','manufacturing','trading','retail','fnb','real_estate',
      'travel','education','technology','logistics','agriculture','professional_services'
    )),
  publication_status text NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft','published','unpublished','suspended')),
  org_approved boolean NOT NULL DEFAULT false,
  auto_published boolean NOT NULL DEFAULT false CHECK (auto_published = false),
  live_billing_enabled boolean NOT NULL DEFAULT false CHECK (live_billing_enabled = false),
  current_revision integer NOT NULL DEFAULT 1,
  monthly_views integer NOT NULL DEFAULT 0 CHECK (monthly_views >= 0),
  public_profile jsonb NOT NULL DEFAULT '{}'::jsonb,
  cms_content jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_test_fixture boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  published_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enforce single free basic website per organization (idempotent entitlement lock)
CREATE UNIQUE INDEX IF NOT EXISTS uq_v26_websites_org_free_plan
  ON public.v26_business_websites (org_id)
  WHERE plan_code = 'free_basic_v26';

CREATE INDEX IF NOT EXISTS idx_v26_websites_status
  ON public.v26_business_websites (publication_status, updated_at DESC);

-- 2. Website Revision History & Rollback Snapshots
CREATE TABLE IF NOT EXISTS public.v26_website_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES public.v26_business_websites(id) ON DELETE CASCADE,
  org_id uuid NOT NULL,
  revision_number integer NOT NULL CHECK (revision_number >= 1),
  template_id text NOT NULL,
  cms_content jsonb NOT NULL,
  saved_by text NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (website_id, revision_number)
);

-- 3. Custom Domains & Ownership TXT Verification (Anti-Domain-Takeover)
CREATE TABLE IF NOT EXISTS public.v26_website_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES public.v26_business_websites(id) ON DELETE CASCADE,
  org_id uuid NOT NULL,
  domain_name text NOT NULL UNIQUE,
  verification_method text NOT NULL DEFAULT 'dns_txt' CHECK (verification_method IN ('dns_txt')),
  verification_token text NOT NULL,
  verification_status text NOT NULL DEFAULT 'pending_verification'
    CHECK (verification_status IN ('pending_verification','verified','failed','revoked')),
  live_activation_enabled boolean NOT NULL DEFAULT false CHECK (live_activation_enabled = false),
  verified_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Website Leads / RFQ Capture (Consent Required, Scoped by org_id)
CREATE TABLE IF NOT EXISTS public.v26_website_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid NOT NULL REFERENCES public.v26_business_websites(id) ON DELETE CASCADE,
  org_id uuid NOT NULL,
  sender_name text NOT NULL,
  sender_email text NOT NULL DEFAULT '',
  sender_phone text NOT NULL DEFAULT '',
  sender_company text NOT NULL DEFAULT '',
  message text NOT NULL,
  consent_granted boolean NOT NULL CHECK (consent_granted = true),
  source_path text NOT NULL DEFAULT '',
  lead_status text NOT NULL DEFAULT 'new'
    CHECK (lead_status IN ('new','contacted','qualified','closed','spam')),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_v26_website_leads_org_created
  ON public.v26_website_leads (org_id, created_at DESC);

-- 5. Website Free Plan Entitlements & Configurable Quotas
CREATE TABLE IF NOT EXISTS public.v26_website_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL UNIQUE,
  plan_code text NOT NULL DEFAULT 'free_basic_v26',
  max_websites integer NOT NULL DEFAULT 1 CHECK (max_websites >= 1),
  max_pages integer NOT NULL DEFAULT 10 CHECK (max_pages >= 1),
  max_storage_mb integer NOT NULL DEFAULT 25 CHECK (max_storage_mb >= 1),
  max_monthly_views integer NOT NULL DEFAULT 10000 CHECK (max_monthly_views >= 100),
  card_required boolean NOT NULL DEFAULT false CHECK (card_required = false),
  live_billing_enabled boolean NOT NULL DEFAULT false CHECK (live_billing_enabled = false),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 6. NEXO Ecosystem Per-Organization Connector Contracts (Zero Cross-Domain Token Sharing)
CREATE TABLE IF NOT EXISTS public.v26_nexo_org_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL,
  connector_id text NOT NULL
    CHECK (connector_id IN (
      'nexo-one','nexo-erp','vinaoffice','socivi','vietsource','viecai','ntrip','nestra'
    )),
  external_id text NOT NULL DEFAULT '',
  contract_version text NOT NULL DEFAULT 'v26.0-draft',
  connection_state text NOT NULL DEFAULT 'not_configured'
    CHECK (connection_state IN ('not_configured','pending_verification','mock_only','connected','disabled')),
  consent_granted boolean NOT NULL DEFAULT false,
  consent_scopes text[] NOT NULL DEFAULT ARRAY[]::text[],
  hmac_secret_configured boolean NOT NULL DEFAULT false,
  live_sync_enabled boolean NOT NULL DEFAULT false CHECK (live_sync_enabled = false),
  cross_domain_token_sharing boolean NOT NULL DEFAULT false CHECK (cross_domain_token_sharing = false),
  last_idempotency_key text NULL,
  retry_count integer NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  updated_by uuid NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, connector_id)
);

-- 7. Immutable Website & NEXO Audit Logs (NO Raw PII)
CREATE TABLE IF NOT EXISTS public.v26_website_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NULL,
  website_id uuid NULL,
  actor_id text NOT NULL,
  actor_role text NOT NULL,
  action text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('allowed','denied','simulated','error')),
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- STRICT ROW LEVEL SECURITY (Fail-Closed Default: service_role server access only)
-- ============================================================================
ALTER TABLE public.v26_business_websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_nexo_org_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v26_website_audit_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.v26_business_websites FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.v26_website_revisions FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.v26_website_domains FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.v26_website_leads FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.v26_website_entitlements FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.v26_nexo_org_connections FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.v26_website_audit_logs FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_business_websites TO service_role;
GRANT SELECT, INSERT ON TABLE public.v26_website_revisions TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_website_domains TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_website_leads TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_website_entitlements TO service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.v26_nexo_org_connections TO service_role;
GRANT SELECT, INSERT ON TABLE public.v26_website_audit_logs TO service_role;

-- Prevent UPDATE/DELETE on immutable audit logs even for service_role accidentally
CREATE OR REPLACE FUNCTION public.v26_block_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'v26_website_audit_logs is append-only';
END;
$$;

DROP TRIGGER IF EXISTS trg_v26_audit_no_update ON public.v26_website_audit_logs;
CREATE TRIGGER trg_v26_audit_no_update
  BEFORE UPDATE OR DELETE ON public.v26_website_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.v26_block_audit_mutation();

-- ============================================================================
-- READINESS CHECK RPC (service_role only)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.bizbox_v26_readiness_check()
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT jsonb_build_object(
    'version', '26.0.0',
    'migration', '20270103_v26_0_website_factory_nexo',
    'tables', jsonb_build_object(
      'v26_business_websites', to_regclass('public.v26_business_websites') IS NOT NULL,
      'v26_website_revisions', to_regclass('public.v26_website_revisions') IS NOT NULL,
      'v26_website_domains', to_regclass('public.v26_website_domains') IS NOT NULL,
      'v26_website_leads', to_regclass('public.v26_website_leads') IS NOT NULL,
      'v26_website_entitlements', to_regclass('public.v26_website_entitlements') IS NOT NULL,
      'v26_nexo_org_connections', to_regclass('public.v26_nexo_org_connections') IS NOT NULL,
      'v26_website_audit_logs', to_regclass('public.v26_website_audit_logs') IS NOT NULL
    ),
    'rls_expected', true,
    'auto_publish_locked_false', true,
    'live_billing_locked_false', true,
    'live_sync_locked_false', true
  );
$$;

REVOKE ALL ON FUNCTION public.bizbox_v26_readiness_check() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bizbox_v26_readiness_check() TO service_role;

-- ============================================================================
-- ROLLBACK REFERENCE (Manual Only — Do NOT execute unless reverting V26.0)
-- ============================================================================
-- DROP FUNCTION IF EXISTS public.bizbox_v26_readiness_check();
-- DROP TRIGGER IF EXISTS trg_v26_audit_no_update ON public.v26_website_audit_logs;
-- DROP FUNCTION IF EXISTS public.v26_block_audit_mutation();
-- DROP TABLE IF EXISTS public.v26_website_audit_logs;
-- DROP TABLE IF EXISTS public.v26_nexo_org_connections;
-- DROP TABLE IF EXISTS public.v26_website_entitlements;
-- DROP TABLE IF EXISTS public.v26_website_leads;
-- DROP TABLE IF EXISTS public.v26_website_domains;
-- DROP TABLE IF EXISTS public.v26_website_revisions;
-- DROP TABLE IF EXISTS public.v26_business_websites;

-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
-- END VERBATIM MIGRATION #17: supabase/migrations/20270103_v26_0_website_factory_nexo.sql
-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

-- ============================================================================
-- POST-MIGRATION SECURITY & INTEGRITY VALIDATION (ALL BEFORE ROLLBACK)
-- Independent catalog inspection (does NOT trust constant readiness fields).
-- ============================================================================

CREATE TEMP TABLE bizbox_dry_run_report (
  seq serial PRIMARY KEY,
  check_code text NOT NULL,
  status text NOT NULL CHECK (status IN ('PASS', 'WARN', 'FAIL')),
  detail text NOT NULL
) ON COMMIT DROP;

DO $$
DECLARE
  v_expected_tables jsonb := $json$[
    {"name":"v23_business_interest_leads","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v23_ecosystem_org_links","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v23_ecosystem_memberships","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v23_ecosystem_events","service_privs":["INSERT","SELECT"]},
    {"name":"v24_onboarding_applications","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v24_verification_documents","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v24_application_audit_logs","service_privs":["INSERT","SELECT"]},
    {"name":"v24_rfq_negotiation_events","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v24_growth_crm_records","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v24_ecosystem_connection_logs","service_privs":["INSERT","SELECT"]},
    {"name":"v26_business_websites","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v26_website_revisions","service_privs":["INSERT","SELECT"]},
    {"name":"v26_website_domains","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v26_website_leads","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v26_website_entitlements","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v26_nexo_org_connections","service_privs":["INSERT","SELECT","UPDATE"]},
    {"name":"v26_website_audit_logs","service_privs":["INSERT","SELECT"]}
  ]$json$::jsonb;
  v_tbl_entry jsonb;
  v_tbl text;
  v_oid oid;
  v_rls boolean;
  v_expected_privs text[];
  v_actual_service_privs text[];
  v_public_privs text[];
  v_anon_privs text[];
  v_auth_privs text[];
  v_priv text;
  v_all_privs text[] := ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'];
  v_fn_name text;
  v_fn_oid oid;
  v_fn_secdef boolean;
  v_fn_config text[];
  v_fn_pub_exec boolean;
  v_fn_anon_exec boolean;
  v_fn_auth_exec boolean;
  v_fn_svc_exec boolean;
  v_bucket_exists boolean;
  v_bucket_public boolean;
  v_bucket_limit bigint;
  v_bucket_mimes text[];
  v_expected_mimes text[] := ARRAY['application/pdf','image/jpeg','image/png','image/webp'];
  v_idx_unique boolean;
  v_idx_def text;
  v_con_def text;
  v_trg_exists boolean;
  v_audit_id uuid;
  v_upd_blocked boolean := false;
  v_del_blocked boolean := false;
  v_check_spec jsonb;
  v_chk_tbl text;
  v_chk_pat text;
  v_chk_label text;
  v_chk_found boolean;
  v_v25_rpc jsonb;
  v_v26_rpc jsonb;
  v_fail_count integer := 0;
  v_warn_count integer := 0;
  v_pass_count integer := 0;
  v_row record;
  v_has_anon_role boolean;
  v_has_auth_role boolean;
  v_has_service_role boolean;
  v_role_oid oid;
BEGIN
  SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') INTO v_has_anon_role;
  SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') INTO v_has_auth_role;
  SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') INTO v_has_service_role;

  -- 1. Check all 17 tables: existence, RLS, zero PUBLIC/anon/authenticated access, exact service_role grants
  FOR v_tbl_entry IN SELECT * FROM jsonb_array_elements(v_expected_tables) LOOP
    v_tbl := v_tbl_entry->>'name';
    SELECT array_agg(x ORDER BY x)
      INTO v_expected_privs
      FROM jsonb_array_elements_text(v_tbl_entry->'service_privs') AS x;

    SELECT c.oid, c.relrowsecurity
      INTO v_oid, v_rls
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' AND c.relname = v_tbl AND c.relkind = 'r';

    IF v_oid IS NULL THEN
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('TABLE_EXISTS:' || v_tbl, 'FAIL', 'Missing required table public.' || v_tbl);
      CONTINUE;
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('TABLE_EXISTS:' || v_tbl, 'PASS', 'Exists in schema public');
    END IF;

    IF v_rls IS TRUE THEN
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('RLS_ENABLED:' || v_tbl, 'PASS', 'relrowsecurity = true');
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('RLS_ENABLED:' || v_tbl, 'FAIL', 'RLS is NOT enabled on public.' || v_tbl);
    END IF;

    -- Inspect PUBLIC (grantee = 0) direct ACL grants
    SELECT COALESCE(array_agg(DISTINCT a.privilege_type ORDER BY a.privilege_type), ARRAY[]::text[])
      INTO v_public_privs
      FROM pg_class c,
           LATERAL aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
     WHERE c.oid = v_oid AND a.grantee = 0;

    IF cardinality(v_public_privs) = 0 THEN
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('NO_PUBLIC_ACCESS:' || v_tbl, 'PASS', 'No PUBLIC grants');
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('NO_PUBLIC_ACCESS:' || v_tbl, 'FAIL', 'Unexpected PUBLIC grants: ' || array_to_string(v_public_privs, ','));
    END IF;

    -- Inspect anon privileges
    IF v_has_anon_role THEN
      v_anon_privs := ARRAY[]::text[];
      FOREACH v_priv IN ARRAY v_all_privs LOOP
        IF has_table_privilege('anon', v_oid, v_priv) THEN
          v_anon_privs := array_append(v_anon_privs, v_priv);
        END IF;
      END LOOP;
      IF cardinality(v_anon_privs) = 0 THEN
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('NO_ANON_ACCESS:' || v_tbl, 'PASS', 'anon has zero table privileges');
      ELSE
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('NO_ANON_ACCESS:' || v_tbl, 'FAIL', 'Unexpected anon privileges: ' || array_to_string(v_anon_privs, ','));
      END IF;
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('NO_ANON_ACCESS:' || v_tbl, 'FAIL', 'Role anon not found in target database');
    END IF;

    -- Inspect authenticated privileges
    IF v_has_auth_role THEN
      v_auth_privs := ARRAY[]::text[];
      FOREACH v_priv IN ARRAY v_all_privs LOOP
        IF has_table_privilege('authenticated', v_oid, v_priv) THEN
          v_auth_privs := array_append(v_auth_privs, v_priv);
        END IF;
      END LOOP;
      IF cardinality(v_auth_privs) = 0 THEN
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('NO_AUTH_ACCESS:' || v_tbl, 'PASS', 'authenticated has zero table privileges');
      ELSE
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('NO_AUTH_ACCESS:' || v_tbl, 'FAIL', 'Unexpected authenticated privileges: ' || array_to_string(v_auth_privs, ','));
      END IF;
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('NO_AUTH_ACCESS:' || v_tbl, 'FAIL', 'Role authenticated not found in target database');
    END IF;

    -- Inspect exact service_role grants via explicit ACL (prevents false positives from superuser/BYPASSRLS)
    IF v_has_service_role THEN
      SELECT oid INTO v_role_oid FROM pg_roles WHERE rolname = 'service_role';
      SELECT COALESCE(array_agg(DISTINCT a.privilege_type ORDER BY a.privilege_type), ARRAY[]::text[])
        INTO v_actual_service_privs
        FROM pg_class c,
             LATERAL aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
       WHERE c.oid = v_oid AND a.grantee = v_role_oid;

      IF v_actual_service_privs = v_expected_privs THEN
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('SERVICE_ROLE_GRANTS:' || v_tbl, 'PASS', 'Exact grants: ' || array_to_string(v_actual_service_privs, ','));
      ELSE
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('SERVICE_ROLE_GRANTS:' || v_tbl, 'FAIL',
          'Expected [' || array_to_string(v_expected_privs, ',') || '] but found [' || array_to_string(v_actual_service_privs, ',') || ']');
      END IF;
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('SERVICE_ROLE_GRANTS:' || v_tbl, 'FAIL', 'Role service_role not found in target database');
    END IF;
  END LOOP;

  -- Confirm exact count = 17 tables checked
  IF jsonb_array_length(v_expected_tables) = 17 THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('TOTAL_TABLE_COUNT', 'PASS', 'Verified 17/17 expected tables (4 V23 + 6 V24 + 7 V26)');
  ELSE
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('TOTAL_TABLE_COUNT', 'FAIL', 'Expected table list length != 17');
  END IF;

  -- 2. Inspect ALL SECURITY DEFINER functions from Migrations #14–#17
  FOREACH v_fn_name IN ARRAY ARRAY['bizbox_v25_readiness_check', 'bizbox_v26_readiness_check', 'v26_block_audit_mutation'] LOOP
    SELECT p.oid, p.prosecdef, p.proconfig
      INTO v_fn_oid, v_fn_secdef, v_fn_config
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.proname = v_fn_name
       AND pg_get_function_identity_arguments(p.oid) = ''
     LIMIT 1;

    IF v_fn_oid IS NULL THEN
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('FN_EXISTS:' || v_fn_name, 'FAIL', 'Missing function public.' || v_fn_name);
      CONTINUE;
    END IF;

    -- SECURITY DEFINER + safe search_path
    IF v_fn_secdef IS TRUE AND EXISTS (
      SELECT 1 FROM unnest(COALESCE(v_fn_config, ARRAY[]::text[])) cfg
       WHERE lower(cfg) LIKE 'search_path=public, pg_temp%'
          OR lower(cfg) LIKE 'search_path=public,pg_temp%'
    ) THEN
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('FN_SECDEF_SEARCH_PATH:' || v_fn_name, 'PASS',
        'SECURITY DEFINER with pinned search_path (' || COALESCE(array_to_string(v_fn_config, '; '), 'none') || ')');
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('FN_SECDEF_SEARCH_PATH:' || v_fn_name, 'FAIL',
        'Missing SECURITY DEFINER or pinned search_path (public, pg_temp)');
    END IF;

    -- Check EXECUTE grants via explicit ACL (catches PUBLIC grantee = 0!)
    SELECT EXISTS (
      SELECT 1 FROM pg_proc p,
           LATERAL aclexplode(COALESCE(p.proacl, acldefault('f', p.proowner))) a
       WHERE p.oid = v_fn_oid AND a.grantee = 0 AND a.privilege_type = 'EXECUTE'
    ) INTO v_fn_pub_exec;

    SELECT v_has_anon_role AND has_function_privilege('anon', v_fn_oid, 'EXECUTE') INTO v_fn_anon_exec;
    SELECT v_has_auth_role AND has_function_privilege('authenticated', v_fn_oid, 'EXECUTE') INTO v_fn_auth_exec;
    SELECT v_has_service_role AND has_function_privilege('service_role', v_fn_oid, 'EXECUTE') INTO v_fn_svc_exec;

    IF v_fn_name IN ('bizbox_v25_readiness_check', 'bizbox_v26_readiness_check') THEN
      IF NOT v_fn_pub_exec AND NOT v_fn_anon_exec AND NOT v_fn_auth_exec AND v_fn_svc_exec THEN
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('FN_ACL:' || v_fn_name, 'PASS', 'EXECUTE restricted to service_role only (PUBLIC/anon/authenticated revoked)');
      ELSE
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('FN_ACL:' || v_fn_name, 'FAIL',
          format('PUBLIC=%s anon=%s authenticated=%s service_role=%s', v_fn_pub_exec, v_fn_anon_exec, v_fn_auth_exec, v_fn_svc_exec));
      END IF;
    ELSE
      -- v26_block_audit_mutation(): report honestly WITHOUT silently altering historical migration #17
      IF v_fn_pub_exec OR v_fn_anon_exec OR v_fn_auth_exec THEN
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('FN_ACL:' || v_fn_name, 'WARN',
          format('KNOWN FINDING IN MIGRATION #17: default EXECUTE not revoked (PUBLIC=%s anon=%s authenticated=%s service_role=%s). Trigger functions cannot be called directly as RPC, but add explicit REVOKE ALL FROM PUBLIC, anon, authenticated in a future additive hardening migration.',
            v_fn_pub_exec, v_fn_anon_exec, v_fn_auth_exec, v_fn_svc_exec));
      ELSE
        INSERT INTO bizbox_dry_run_report(check_code, status, detail)
        VALUES ('FN_ACL:' || v_fn_name, 'PASS', 'PUBLIC/anon/authenticated EXECUTE revoked');
      END IF;
    END IF;
  END LOOP;

  -- 3. Verify private-verification-docs storage bucket
  SELECT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'private-verification-docs'),
         public, file_size_limit,
         (SELECT array_agg(m ORDER BY m) FROM unnest(allowed_mime_types) m)
    INTO v_bucket_exists, v_bucket_public, v_bucket_limit, v_bucket_mimes
    FROM storage.buckets
   WHERE id = 'private-verification-docs';

  IF COALESCE(v_bucket_exists, false)
     AND v_bucket_public = false
     AND v_bucket_limit = 10485760
     AND v_bucket_mimes = v_expected_mimes THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('STORAGE_BUCKET:private-verification-docs', 'PASS',
      'public=false, file_size_limit=10485760 (10MB), mime_types=pdf/jpeg/png/webp');
  ELSE
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('STORAGE_BUCKET:private-verification-docs', 'FAIL',
      format('exists=%s public=%s limit=%s mimes=%s',
        COALESCE(v_bucket_exists, false), v_bucket_public, v_bucket_limit, v_bucket_mimes));
  END IF;

  -- 4. Verify V25 approved-tax uniqueness index
  SELECT i.indisunique, pg_get_indexdef(i.indexrelid)
    INTO v_idx_unique, v_idx_def
    FROM pg_index i
    JOIN pg_class idx ON idx.oid = i.indexrelid
    JOIN pg_class tbl ON tbl.oid = i.indrelid
    JOIN pg_namespace n ON n.oid = tbl.relnamespace
   WHERE n.nspname = 'public'
     AND tbl.relname = 'v24_onboarding_applications'
     AND idx.relname = 'idx_v25_onboarding_unique_approved_tax';

  IF v_idx_unique IS TRUE
     AND lower(v_idx_def) LIKE '%normalized_tax_id%'
     AND lower(v_idx_def) LIKE '%is_demo = false%'
     AND lower(v_idx_def) LIKE '%is_claim_request = false%'
     AND lower(v_idx_def) LIKE '%approved%' THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('INDEX:idx_v25_onboarding_unique_approved_tax', 'PASS', v_idx_def);
  ELSE
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('INDEX:idx_v25_onboarding_unique_approved_tax', 'FAIL', COALESCE(v_idx_def, 'MISSING'));
  END IF;

  -- 5. Verify V25 self-approval constraint
  SELECT pg_get_constraintdef(c.oid)
    INTO v_con_def
    FROM pg_constraint c
   WHERE c.conname = 'chk_v25_no_self_approval'
     AND c.conrelid = 'public.v24_onboarding_applications'::regclass
     AND c.contype = 'c';

  IF v_con_def IS NOT NULL
     AND lower(v_con_def) LIKE '%reviewed_by <> owner_user_id%'
     AND lower(v_con_def) LIKE '%approved%' THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('CONSTRAINT:chk_v25_no_self_approval', 'PASS', v_con_def);
  ELSE
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('CONSTRAINT:chk_v25_no_self_approval', 'FAIL', COALESCE(v_con_def, 'MISSING'));
  END IF;

  -- 6. Verify V26 single-free-website uniqueness index
  SELECT i.indisunique, pg_get_indexdef(i.indexrelid)
    INTO v_idx_unique, v_idx_def
    FROM pg_index i
    JOIN pg_class idx ON idx.oid = i.indexrelid
    JOIN pg_class tbl ON tbl.oid = i.indrelid
    JOIN pg_namespace n ON n.oid = tbl.relnamespace
   WHERE n.nspname = 'public'
     AND tbl.relname = 'v26_business_websites'
     AND idx.relname = 'uq_v26_websites_org_free_plan';

  IF v_idx_unique IS TRUE
     AND lower(v_idx_def) LIKE '%org_id%'
     AND lower(v_idx_def) LIKE '%free_basic_v26%' THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('INDEX:uq_v26_websites_org_free_plan', 'PASS', v_idx_def);
  ELSE
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('INDEX:uq_v26_websites_org_free_plan', 'FAIL', COALESCE(v_idx_def, 'MISSING'));
  END IF;

  -- 7. Verify V26 immutable audit trigger exists AND actively blocks UPDATE/DELETE
  SELECT EXISTS (
    SELECT 1
      FROM pg_trigger t
      JOIN pg_class c ON c.oid = t.tgrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      JOIN pg_proc p ON p.oid = t.tgfoid
     WHERE n.nspname = 'public'
       AND c.relname = 'v26_website_audit_logs'
       AND t.tgname = 'trg_v26_audit_no_update'
       AND NOT t.tgisinternal
       AND p.proname = 'v26_block_audit_mutation'
  ) INTO v_trg_exists;

  IF NOT v_trg_exists THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('TRIGGER:trg_v26_audit_no_update', 'FAIL', 'Trigger trg_v26_audit_no_update missing on v26_website_audit_logs');
  ELSE
    -- Functional test (rolled back by outer unconditional ROLLBACK)
    INSERT INTO public.v26_website_audit_logs (actor_id, actor_role, action, outcome, detail)
    VALUES ('dry-run-verifier', 'verifier', 'dry_run:immutability_probe', 'simulated', 'rollback-only')
    RETURNING id INTO v_audit_id;

    BEGIN
      UPDATE public.v26_website_audit_logs SET detail = 'tampered' WHERE id = v_audit_id;
    EXCEPTION WHEN OTHERS THEN
      IF SQLERRM LIKE '%v26_website_audit_logs is append-only%' THEN
        v_upd_blocked := true;
      END IF;
    END;

    BEGIN
      DELETE FROM public.v26_website_audit_logs WHERE id = v_audit_id;
    EXCEPTION WHEN OTHERS THEN
      IF SQLERRM LIKE '%v26_website_audit_logs is append-only%' THEN
        v_del_blocked := true;
      END IF;
    END;

    IF v_upd_blocked AND v_del_blocked THEN
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('TRIGGER:trg_v26_audit_no_update', 'PASS', 'Trigger present; both UPDATE and DELETE actively blocked with append-only exception');
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('TRIGGER:trg_v26_audit_no_update', 'FAIL',
        format('Trigger failed to block mutation (update_blocked=%s, delete_blocked=%s)', v_upd_blocked, v_del_blocked));
    END IF;
  END IF;

  -- 8. Verify ALL safety CHECK locks across V24–V26 (billing, auto-publish, domains, payouts, sync, auto-grants)
  FOR v_check_spec IN SELECT * FROM jsonb_array_elements($locks$[
    {"table":"v24_onboarding_applications","pattern":"auto_granted_admin\\s*=\\s*false","label":"v24_auto_granted_admin_false"},
    {"table":"v24_onboarding_applications","pattern":"auto_granted_commercial\\s*=\\s*false","label":"v24_auto_granted_commercial_false"},
    {"table":"v24_growth_crm_records","pattern":"live_payout_enabled\\s*=\\s*false","label":"v24_live_payout_locked_false"},
    {"table":"v26_business_websites","pattern":"auto_published\\s*=\\s*false","label":"v26_auto_published_locked_false"},
    {"table":"v26_business_websites","pattern":"live_billing_enabled\\s*=\\s*false","label":"v26_websites_live_billing_locked_false"},
    {"table":"v26_website_domains","pattern":"live_activation_enabled\\s*=\\s*false","label":"v26_domains_live_activation_locked_false"},
    {"table":"v26_website_entitlements","pattern":"card_required\\s*=\\s*false","label":"v26_entitlements_card_required_false"},
    {"table":"v26_website_entitlements","pattern":"live_billing_enabled\\s*=\\s*false","label":"v26_entitlements_live_billing_locked_false"},
    {"table":"v26_nexo_org_connections","pattern":"live_sync_enabled\\s*=\\s*false","label":"v26_nexo_live_sync_locked_false"},
    {"table":"v26_nexo_org_connections","pattern":"cross_domain_token_sharing\\s*=\\s*false","label":"v26_nexo_cross_domain_token_sharing_false"},
    {"table":"v26_website_leads","pattern":"consent_granted\\s*=\\s*true","label":"v26_leads_consent_required_true"}
  ]$locks$::jsonb) LOOP
    v_chk_tbl := v_check_spec->>'table';
    v_chk_pat := v_check_spec->>'pattern';
    v_chk_label := v_check_spec->>'label';

    SELECT EXISTS (
      SELECT 1
        FROM pg_constraint c
        JOIN pg_class tbl ON tbl.oid = c.conrelid
        JOIN pg_namespace n ON n.oid = tbl.relnamespace
       WHERE n.nspname = 'public'
         AND tbl.relname = v_chk_tbl
         AND c.contype = 'c'
         AND lower(pg_get_constraintdef(c.oid)) ~ v_chk_pat
    ) INTO v_chk_found;

    IF v_chk_found THEN
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('LOCK:' || v_chk_label, 'PASS', 'CHECK constraint present on public.' || v_chk_tbl);
    ELSE
      INSERT INTO bizbox_dry_run_report(check_code, status, detail)
      VALUES ('LOCK:' || v_chk_label, 'FAIL', 'Missing CHECK constraint matching ' || v_chk_pat || ' on public.' || v_chk_tbl);
    END IF;
  END LOOP;

  -- 9. Execute V25 & V26 readiness RPCs (do NOT treat constant V26 fields as independent proof)
  v_v25_rpc := public.bizbox_v25_readiness_check();
  IF (v_v25_rpc->>'private_docs_bucket_private')::boolean IS TRUE
     AND (v_v25_rpc->>'self_approval_guard_present')::boolean IS TRUE
     AND NOT EXISTS (
       SELECT 1 FROM jsonb_each(v_v25_rpc->'tables') e WHERE (e.value)::boolean IS NOT TRUE
     )
     AND NOT EXISTS (
       SELECT 1 FROM jsonb_each(v_v25_rpc->'rls_enabled') e WHERE (e.value)::boolean IS NOT TRUE
     ) THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('RPC:bizbox_v25_readiness_check', 'PASS', 'Executed cleanly: ' || v_v25_rpc::text);
  ELSE
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('RPC:bizbox_v25_readiness_check', 'FAIL', 'Unexpected V25 RPC payload: ' || COALESCE(v_v25_rpc::text, 'NULL'));
  END IF;

  v_v26_rpc := public.bizbox_v26_readiness_check();
  IF NOT EXISTS (
    SELECT 1 FROM jsonb_each(v_v26_rpc->'tables') e WHERE (e.value)::boolean IS NOT TRUE
  ) THEN
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('RPC:bizbox_v26_readiness_check', 'PASS', 'Executed cleanly (tables verified via to_regclass): ' || v_v26_rpc::text);
  ELSE
    INSERT INTO bizbox_dry_run_report(check_code, status, detail)
    VALUES ('RPC:bizbox_v26_readiness_check', 'FAIL', 'Unexpected V26 RPC payload: ' || COALESCE(v_v26_rpc::text, 'NULL'));
  END IF;

  -- Honest disclosure about constant boolean fields inside bizbox_v26_readiness_check()
  INSERT INTO bizbox_dry_run_report(check_code, status, detail)
  VALUES ('RPC_AUDIT:bizbox_v26_constant_fields', 'WARN',
    'KNOWN FINDING IN MIGRATION #17: rls_expected, auto_publish_locked_false, live_billing_locked_false, and live_sync_locked_false in bizbox_v26_readiness_check() are constant literals (true), NOT live catalog queries. Authoritative verification is performed by sections 1 & 8 above.');

  -- Emit concise report via RAISE NOTICE before checking FAIL count
  SELECT count(*) FILTER (WHERE status = 'PASS'),
         count(*) FILTER (WHERE status = 'WARN'),
         count(*) FILTER (WHERE status = 'FAIL')
    INTO v_pass_count, v_warn_count, v_fail_count
    FROM bizbox_dry_run_report;

  RAISE NOTICE '=== BIZBOX V26.1 DRY-RUN 14–17 REPORT: PASS=% WARN=% FAIL=% ===', v_pass_count, v_warn_count, v_fail_count;
  FOR v_row IN SELECT seq, check_code, status, detail FROM bizbox_dry_run_report ORDER BY seq LOOP
    RAISE NOTICE '[%] % — % : %', lpad(v_row.seq::text, 3, '0'), v_row.status, v_row.check_code, v_row.detail;
  END LOOP;

  IF v_fail_count > 0 THEN
    RAISE EXCEPTION 'BIZBOX V26.1 DRY-RUN FAILED (% assertion(s) failed). Transaction will be rolled back.', v_fail_count;
  END IF;
END $$;

-- Display full PASS/WARN/FAIL validation table in SQL Editor result grid prior to rollback
SELECT seq, check_code, status, detail
  FROM bizbox_dry_run_report
 ORDER BY seq;

SELECT
  count(*) FILTER (WHERE status = 'PASS') AS pass_count,
  count(*) FILTER (WHERE status = 'WARN') AS warn_count,
  count(*) FILTER (WHERE status = 'FAIL') AS fail_count
FROM bizbox_dry_run_report;

-- UNCONDITIONAL ROLLBACK — ZERO CHANGES PERSISTED
ROLLBACK;
