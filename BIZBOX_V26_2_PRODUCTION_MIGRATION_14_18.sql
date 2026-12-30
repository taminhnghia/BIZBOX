-- ============================================================================
-- BIZBOX V26.2 — ONE-TIME PRODUCTION MIGRATION PACKAGE (#14–#18)
-- ============================================================================
-- AUTHORIZATION : PREPARATION ONLY — DO NOT EXECUTE WITHOUT EXPLICIT APPROVAL
-- Repository    : taminhnghia/BIZBOX
-- Canonical SHA : e17d337c4328bba1d7ffd6b7f17ba1e5f3d2626b
-- Target DB     : Supabase dknrnzxwgqkfdtscrqkv
-- Verified Prep : Dry-run #14–#18 = 130 PASS, 0 WARN, 0 FAIL
--               : Post-rollback baseline = 90 public tables, 0 new tables/fns
--               : Backup archive created & readability verified by owner
--
-- EXECUTION GUARANTEES:
--   1. Single atomic transaction (BEGIN ... final COMMIT).
--   2. SET LOCAL lock_timeout = '5s'; SET LOCAL statement_timeout = '60s';
--   3. Fail-closed preflight checks (exact 90 public tables, 0/17 target tables,
--      0/3 target functions, required roles & storage schema).
--   4. Exact verbatim Migrations #14 -> #15 -> #16 -> #17 -> #18.
--   5. All 130 verified dry-run security assertions preserved (127 static/RPC +
--      3 active probes executed inside a SAVEPOINT and rolled back).
--   6. Zero synthetic test records persist (verified = 0 rows across all 17
--      new tables after ROLLBACK TO SAVEPOINT).
--   7. Final schema check: 107 public tables (90 + 17), 3 target functions.
--   8. Aborts ENTIRE transaction if ANY assertion fails OR ANY WARN > 0.
--   9. Commercial flags (payments, payouts, auto-publish, live billing,
--      domain activation, NEXO live sync) remain LOCKED FALSE by CHECK guards.
-- ============================================================================

BEGIN;

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';

-- ============================================================================
-- PREFLIGHT GATE (FAIL-CLOSED BEFORE MIGRATION #14)
-- ============================================================================
DO $$
DECLARE
  v_target_tables text[] := ARRAY[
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
  v_target_fns text[] := ARRAY[
    'bizbox_v25_readiness_check',
    'bizbox_v26_readiness_check',
    'v26_block_audit_mutation'
  ];
  v_public_table_count integer;
  v_existing_targets text[];
  v_existing_fns text[];
  v_role_name text;
BEGIN
  -- 1. Required Supabase roles
  FOREACH v_role_name IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = v_role_name) THEN
      RAISE EXCEPTION 'PREFLIGHT FAILED: Missing required role %.', v_role_name;
    END IF;
  END LOOP;

  -- 2. Required storage schema tables
  IF to_regclass('storage.buckets') IS NULL OR to_regclass('storage.objects') IS NULL THEN
    RAISE EXCEPTION 'PREFLIGHT FAILED: storage.buckets or storage.objects missing.';
  END IF;

  -- 3. Exact baseline public table count = 90
  SELECT count(*)
    INTO v_public_table_count
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public'
     AND c.relkind = 'r';

  IF v_public_table_count <> 90 THEN
    RAISE EXCEPTION 'PREFLIGHT FAILED: Expected 90 public base tables, found %. Aborting atomic transaction.', v_public_table_count;
  END IF;

  -- 4. Absence of all 17 target tables
  SELECT COALESCE(array_agg(t ORDER BY t), ARRAY[]::text[])
    INTO v_existing_targets
    FROM unnest(v_target_tables) t
   WHERE to_regclass('public.' || quote_ident(t)) IS NOT NULL;

  IF cardinality(v_existing_targets) > 0 THEN
    RAISE EXCEPTION 'PREFLIGHT FAILED: Target table(s) already exist: %. Aborting.', array_to_string(v_existing_targets, ', ');
  END IF;

  -- 5. Absence of all 3 target functions
  SELECT COALESCE(array_agg(f ORDER BY f), ARRAY[]::text[])
    INTO v_existing_fns
    FROM unnest(v_target_fns) f
   WHERE EXISTS (
     SELECT 1 FROM pg_proc p
     JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.proname = f
       AND pg_get_function_identity_arguments(p.oid) = ''
   );

  IF cardinality(v_existing_fns) > 0 THEN
    RAISE EXCEPTION 'PREFLIGHT FAILED: Target function(s) already exist: %. Aborting.', array_to_string(v_existing_fns, ', ');
  END IF;

  RAISE NOTICE 'PREFLIGHT PASSED: 90 public tables, 0/17 target tables, 0/3 target functions, required roles & storage schema present.';
END $$;

-- ============================================================================
-- VERBATIM PRODUCTION MIGRATIONS (#14 -> #15 -> #16 -> #17 -> #18)
-- ============================================================================

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- BEGIN VERBATIM MIGRATION #14: supabase/migrations/20261231_v23_0_commercial_membership.sql
-- SHA-256: 159123085d131aeade2a4019704aeb70dc788f753d97d1e1ed1dbe8d959592ee
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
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

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- END VERBATIM MIGRATION #14: supabase/migrations/20261231_v23_0_commercial_membership.sql
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- BEGIN VERBATIM MIGRATION #15: supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql
-- SHA-256: b8b61a45ce75421dd902868dbf5e879f65bc9410a5b1bf15284f81b16339923e
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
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

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- END VERBATIM MIGRATION #15: supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- BEGIN VERBATIM MIGRATION #16: supabase/migrations/20270102_v25_0_customer_zero_hardening.sql
-- SHA-256: 60d18ec8f63ee3e10bd6406ede19746f6384bd65b4b5dc97494afc9d8575cba6
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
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

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- END VERBATIM MIGRATION #16: supabase/migrations/20270102_v25_0_customer_zero_hardening.sql
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- BEGIN VERBATIM MIGRATION #17: supabase/migrations/20270103_v26_0_website_factory_nexo.sql
-- SHA-256: bdb9c555ea9c719a1fc36bf13f2d2da70febd6dc624bb6372106675fe1f98526
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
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

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- END VERBATIM MIGRATION #17: supabase/migrations/20270103_v26_0_website_factory_nexo.sql
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- BEGIN VERBATIM MIGRATION #18: supabase/migrations/20270104_v26_2_final_security_closure.sql
-- SHA-256: 4bfb8499d59bf3432580c80b5bb4515c846b11b0d18b4ecec30b311486233798
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>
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

-- <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<
-- END VERBATIM MIGRATION #18: supabase/migrations/20270104_v26_2_final_security_closure.sql
-- >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>

-- ============================================================================
-- POST-MIGRATION ASSERTION REPORT (TEMP TABLE — DROPPED AUTOMATICALLY ON COMMIT)
-- ============================================================================

CREATE TEMP TABLE bizbox_prod_mig_report (
  seq serial PRIMARY KEY,
  check_code text NOT NULL,
  status text NOT NULL CHECK (status IN ('PASS', 'WARN', 'FAIL')),
  detail text NOT NULL
) ON COMMIT DROP;

-- ----------------------------------------------------------------------------
-- SECTION A: 127 Static Catalog, ACL, Storage, Index, Lock & RPC Assertions
-- ----------------------------------------------------------------------------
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
  v_forbidden_service_privs text[];
  v_has_forbidden_svc text[];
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
  v_storage_rls boolean;
  v_storage_bad_policies integer;
  v_idx_unique boolean;
  v_idx_def text;
  v_con_def text;
  v_check_spec jsonb;
  v_chk_tbl text;
  v_chk_pat text;
  v_chk_label text;
  v_chk_found boolean;
  v_v25_rpc jsonb;
  v_v26_rpc jsonb;
  v_v26_bad_keys text[];
  v_has_anon_role boolean;
  v_has_auth_role boolean;
  v_has_service_role boolean;
  v_role_oid oid;
  v_is_pg17 boolean := current_setting('server_version_num')::int >= 170000;
BEGIN
  IF v_is_pg17 THEN
    v_all_privs := array_append(v_all_privs, 'MAINTAIN');
    v_forbidden_service_privs := ARRAY['DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'];
  ELSE
    v_forbidden_service_privs := ARRAY['DELETE','TRUNCATE','REFERENCES','TRIGGER'];
  END IF;

  SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') INTO v_has_anon_role;
  SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') INTO v_has_auth_role;
  SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') INTO v_has_service_role;

  -- 1. All 17 tables: existence, RLS, zero PUBLIC/anon/authenticated, exact service_role least privilege (102 checks)
  FOR v_tbl_entry IN SELECT * FROM jsonb_array_elements(v_expected_tables) LOOP
    v_tbl := v_tbl_entry->>'name';
    SELECT array_agg(x ORDER BY x) INTO v_expected_privs
      FROM jsonb_array_elements_text(v_tbl_entry->'service_privs') AS x;

    SELECT c.oid, c.relrowsecurity
      INTO v_oid, v_rls
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'public' AND c.relname = v_tbl AND c.relkind = 'r';

    INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
    VALUES ('TABLE_EXISTS:' || v_tbl, CASE WHEN v_oid IS NOT NULL THEN 'PASS' ELSE 'FAIL' END,
            CASE WHEN v_oid IS NOT NULL THEN 'Exists in public' ELSE 'Missing table' END);
    IF v_oid IS NULL THEN CONTINUE; END IF;

    INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
    VALUES ('RLS_ENABLED:' || v_tbl, CASE WHEN v_rls IS TRUE THEN 'PASS' ELSE 'FAIL' END,
            CASE WHEN v_rls IS TRUE THEN 'relrowsecurity = true' ELSE 'RLS NOT enabled' END);

    SELECT COALESCE(array_agg(DISTINCT a.privilege_type ORDER BY a.privilege_type), ARRAY[]::text[])
      INTO v_public_privs
      FROM pg_class c, LATERAL aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
     WHERE c.oid = v_oid AND a.grantee = 0;

    INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
    VALUES ('NO_PUBLIC_ACCESS:' || v_tbl, CASE WHEN cardinality(v_public_privs) = 0 THEN 'PASS' ELSE 'FAIL' END,
            CASE WHEN cardinality(v_public_privs) = 0 THEN 'Zero PUBLIC grants' ELSE 'PUBLIC has: ' || array_to_string(v_public_privs, ',') END);

    IF v_has_anon_role THEN
      v_anon_privs := ARRAY[]::text[];
      FOREACH v_priv IN ARRAY v_all_privs LOOP
        IF has_table_privilege('anon', v_oid, v_priv) THEN v_anon_privs := array_append(v_anon_privs, v_priv); END IF;
      END LOOP;
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('NO_ANON_ACCESS:' || v_tbl, CASE WHEN cardinality(v_anon_privs) = 0 THEN 'PASS' ELSE 'FAIL' END,
              CASE WHEN cardinality(v_anon_privs) = 0 THEN 'Zero anon privileges' ELSE 'anon has: ' || array_to_string(v_anon_privs, ',') END);
    ELSE
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('NO_ANON_ACCESS:' || v_tbl, 'FAIL', 'Role anon missing');
    END IF;

    IF v_has_auth_role THEN
      v_auth_privs := ARRAY[]::text[];
      FOREACH v_priv IN ARRAY v_all_privs LOOP
        IF has_table_privilege('authenticated', v_oid, v_priv) THEN v_auth_privs := array_append(v_auth_privs, v_priv); END IF;
      END LOOP;
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('NO_AUTH_ACCESS:' || v_tbl, CASE WHEN cardinality(v_auth_privs) = 0 THEN 'PASS' ELSE 'FAIL' END,
              CASE WHEN cardinality(v_auth_privs) = 0 THEN 'Zero authenticated privileges' ELSE 'authenticated has: ' || array_to_string(v_auth_privs, ',') END);
    ELSE
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('NO_AUTH_ACCESS:' || v_tbl, 'FAIL', 'Role authenticated missing');
    END IF;

    IF v_has_service_role THEN
      SELECT oid INTO v_role_oid FROM pg_roles WHERE rolname = 'service_role';
      SELECT COALESCE(array_agg(DISTINCT a.privilege_type ORDER BY a.privilege_type), ARRAY[]::text[])
        INTO v_actual_service_privs
        FROM pg_class c, LATERAL aclexplode(COALESCE(c.relacl, acldefault('r', c.relowner))) a
       WHERE c.oid = v_oid AND a.grantee = v_role_oid;

      SELECT COALESCE(array_agg(p ORDER BY p), ARRAY[]::text[])
        INTO v_has_forbidden_svc
        FROM unnest(v_actual_service_privs) p
       WHERE p = ANY(v_forbidden_service_privs);

      IF v_actual_service_privs = v_expected_privs AND cardinality(v_has_forbidden_svc) = 0 THEN
        INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
        VALUES ('SERVICE_ROLE_EXACT_GRANTS:' || v_tbl, 'PASS',
                'Exact: [' || array_to_string(v_actual_service_privs, ',') || '] (0 forbidden)');
      ELSE
        INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
        VALUES ('SERVICE_ROLE_EXACT_GRANTS:' || v_tbl, 'FAIL',
                format('Expected [%s], actual [%s], forbidden [%s]',
                       array_to_string(v_expected_privs, ','),
                       array_to_string(v_actual_service_privs, ','),
                       array_to_string(v_has_forbidden_svc, ',')));
      END IF;
    ELSE
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('SERVICE_ROLE_EXACT_GRANTS:' || v_tbl, 'FAIL', 'Role service_role missing');
    END IF;
  END LOOP;

  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('TOTAL_TABLES_CHECKED',
          CASE WHEN jsonb_array_length(v_expected_tables) = 17 THEN 'PASS' ELSE 'FAIL' END,
          format('Checked %s/17 tables (PG version=%s, MAINTAIN_checked=%s)',
                 jsonb_array_length(v_expected_tables), current_setting('server_version_num'), v_is_pg17));

  -- 2. SECURITY DEFINER functions & EXECUTE privilege closure (6 checks)
  FOREACH v_fn_name IN ARRAY ARRAY['bizbox_v25_readiness_check', 'bizbox_v26_readiness_check', 'v26_block_audit_mutation'] LOOP
    SELECT p.oid, p.prosecdef, p.proconfig
      INTO v_fn_oid, v_fn_secdef, v_fn_config
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.proname = v_fn_name
       AND pg_get_function_identity_arguments(p.oid) = ''
     LIMIT 1;

    IF v_fn_oid IS NULL THEN
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('FN_EXISTS:' || v_fn_name, 'FAIL', 'Missing function public.' || v_fn_name);
      CONTINUE;
    END IF;

    INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
    VALUES ('FN_SECDEF_SEARCH_PATH:' || v_fn_name,
            CASE WHEN v_fn_secdef IS TRUE AND EXISTS (
              SELECT 1 FROM unnest(COALESCE(v_fn_config, ARRAY[]::text[])) cfg
               WHERE lower(cfg) LIKE 'search_path=public, pg_temp%'
                  OR lower(cfg) LIKE 'search_path=public,pg_temp%'
            ) THEN 'PASS' ELSE 'FAIL' END,
            format('secdef=%s config=%s', v_fn_secdef, COALESCE(array_to_string(v_fn_config, '; '), 'none')));

    SELECT EXISTS (
      SELECT 1 FROM pg_proc p, LATERAL aclexplode(COALESCE(p.proacl, acldefault('f', p.proowner))) a
       WHERE p.oid = v_fn_oid AND a.grantee = 0 AND a.privilege_type = 'EXECUTE'
    ) INTO v_fn_pub_exec;
    SELECT v_has_anon_role AND has_function_privilege('anon', v_fn_oid, 'EXECUTE') INTO v_fn_anon_exec;
    SELECT v_has_auth_role AND has_function_privilege('authenticated', v_fn_oid, 'EXECUTE') INTO v_fn_auth_exec;
    SELECT v_has_service_role AND has_function_privilege('service_role', v_fn_oid, 'EXECUTE') INTO v_fn_svc_exec;

    IF v_fn_name = 'v26_block_audit_mutation' THEN
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('FN_ACL:' || v_fn_name,
              CASE WHEN NOT v_fn_pub_exec AND NOT v_fn_anon_exec AND NOT v_fn_auth_exec AND NOT v_fn_svc_exec THEN 'PASS' ELSE 'FAIL' END,
              format('PUBLIC=%s anon=%s authenticated=%s service_role=%s', v_fn_pub_exec, v_fn_anon_exec, v_fn_auth_exec, v_fn_svc_exec));
    ELSE
      INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
      VALUES ('FN_ACL:' || v_fn_name,
              CASE WHEN NOT v_fn_pub_exec AND NOT v_fn_anon_exec AND NOT v_fn_auth_exec AND v_fn_svc_exec THEN 'PASS' ELSE 'FAIL' END,
              format('PUBLIC=%s anon=%s authenticated=%s service_role=%s', v_fn_pub_exec, v_fn_anon_exec, v_fn_auth_exec, v_fn_svc_exec));
    END IF;
  END LOOP;

  -- 3. Private verification docs bucket + storage.objects RLS & policies (2 checks)
  SELECT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'private-verification-docs'),
         public, file_size_limit,
         (SELECT array_agg(m ORDER BY m) FROM unnest(allowed_mime_types) m)
    INTO v_bucket_exists, v_bucket_public, v_bucket_limit, v_bucket_mimes
    FROM storage.buckets WHERE id = 'private-verification-docs';

  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('STORAGE_BUCKET:private-verification-docs',
          CASE WHEN COALESCE(v_bucket_exists, false) AND v_bucket_public = false AND v_bucket_limit = 10485760 AND v_bucket_mimes = v_expected_mimes
               THEN 'PASS' ELSE 'FAIL' END,
          format('exists=%s public=%s limit=%s mimes=%s', COALESCE(v_bucket_exists, false), v_bucket_public, v_bucket_limit, v_bucket_mimes));

  SELECT COALESCE((SELECT c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'storage' AND c.relname = 'objects'), false)
    INTO v_storage_rls;
  SELECT count(*) INTO v_storage_bad_policies
    FROM pg_policies p
   WHERE p.schemaname = 'storage' AND p.tablename = 'objects'
     AND (COALESCE(p.qual, '') ILIKE '%private-verification-docs%' OR COALESCE(p.with_check, '') ILIKE '%private-verification-docs%')
     AND ('public' = ANY(p.roles) OR 'anon' = ANY(p.roles));

  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('STORAGE_POLICIES:private-verification-docs',
          CASE WHEN v_storage_rls AND v_storage_bad_policies = 0 THEN 'PASS' ELSE 'FAIL' END,
          format('storage.objects rls=%s, public_or_anon_policies=%s', v_storage_rls, v_storage_bad_policies));

  -- 4. V25 & V26 uniqueness indexes & constraints (3 checks)
  SELECT i.indisunique, pg_get_indexdef(i.indexrelid) INTO v_idx_unique, v_idx_def
    FROM pg_index i JOIN pg_class idx ON idx.oid = i.indexrelid JOIN pg_class tbl ON tbl.oid = i.indrelid JOIN pg_namespace n ON n.oid = tbl.relnamespace
   WHERE n.nspname = 'public' AND tbl.relname = 'v24_onboarding_applications' AND idx.relname = 'idx_v25_onboarding_unique_approved_tax';
  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('INDEX:idx_v25_onboarding_unique_approved_tax',
          CASE WHEN v_idx_unique IS TRUE AND lower(v_idx_def) LIKE '%normalized_tax_id%' AND lower(v_idx_def) LIKE '%approved%' THEN 'PASS' ELSE 'FAIL' END,
          COALESCE(v_idx_def, 'MISSING'));

  SELECT pg_get_constraintdef(c.oid) INTO v_con_def FROM pg_constraint c
   WHERE c.conname = 'chk_v25_no_self_approval' AND c.conrelid = 'public.v24_onboarding_applications'::regclass AND c.contype = 'c';
  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('CONSTRAINT:chk_v25_no_self_approval',
          CASE WHEN v_con_def IS NOT NULL AND lower(v_con_def) LIKE '%reviewed_by <> owner_user_id%' THEN 'PASS' ELSE 'FAIL' END,
          COALESCE(v_con_def, 'MISSING'));

  SELECT i.indisunique, pg_get_indexdef(i.indexrelid) INTO v_idx_unique, v_idx_def
    FROM pg_index i JOIN pg_class idx ON idx.oid = i.indexrelid JOIN pg_class tbl ON tbl.oid = i.indrelid JOIN pg_namespace n ON n.oid = tbl.relnamespace
   WHERE n.nspname = 'public' AND tbl.relname = 'v26_business_websites' AND idx.relname = 'uq_v26_websites_org_free_plan';
  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('INDEX:uq_v26_websites_org_free_plan',
          CASE WHEN v_idx_unique IS TRUE AND lower(v_idx_def) LIKE '%free_basic_v26%' THEN 'PASS' ELSE 'FAIL' END,
          COALESCE(v_idx_def, 'MISSING'));

  -- 5. All 11 safety CHECK locks across V24–V26 (11 checks)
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
      SELECT 1 FROM pg_constraint c JOIN pg_class tbl ON tbl.oid = c.conrelid JOIN pg_namespace n ON n.oid = tbl.relnamespace
       WHERE n.nspname = 'public' AND tbl.relname = v_chk_tbl AND c.contype = 'c'
         AND lower(pg_get_constraintdef(c.oid)) ~ v_chk_pat
    ) INTO v_chk_found;
    INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
    VALUES ('LOCK:' || v_chk_label, CASE WHEN v_chk_found THEN 'PASS' ELSE 'FAIL' END,
            'CHECK constraint on public.' || v_chk_tbl);
  END LOOP;

  -- 6. Execute V25 & live-catalog V26.2 readiness RPCs (2 checks)
  v_v25_rpc := public.bizbox_v25_readiness_check();
  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('RPC:bizbox_v25_readiness_check',
          CASE WHEN (v_v25_rpc->>'private_docs_bucket_private')::boolean IS TRUE
                AND (v_v25_rpc->>'self_approval_guard_present')::boolean IS TRUE
                AND NOT EXISTS (SELECT 1 FROM jsonb_each(v_v25_rpc->'tables') e WHERE (e.value)::boolean IS NOT TRUE)
                AND NOT EXISTS (SELECT 1 FROM jsonb_each(v_v25_rpc->'rls_enabled') e WHERE (e.value)::boolean IS NOT TRUE)
               THEN 'PASS' ELSE 'FAIL' END,
          v_v25_rpc::text);

  v_v26_rpc := public.bizbox_v26_readiness_check();
  SELECT COALESCE(array_agg(k ORDER BY k), ARRAY[]::text[])
    INTO v_v26_bad_keys
    FROM unnest(ARRAY[
      'catalog_verified','all_17_rls_enabled','service_role_least_privilege_ok',
      'v26_block_audit_mutation_hardened','auto_publish_locked_false','live_billing_locked_false',
      'live_domain_activation_locked_false','live_payout_locked_false','live_sync_locked_false',
      'cross_domain_token_sharing_locked_false','tenant_composite_fks_present','independent_reviewer_guard_present',
      'audit_trigger_present','private_docs_bucket_locked','private_docs_no_anon_policy'
    ]) k
   WHERE COALESCE((v_v26_rpc->>k)::boolean, false) IS NOT TRUE;

  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('RPC:bizbox_v26_readiness_check',
          CASE WHEN v_v26_rpc->>'version' = '26.2.0'
                AND cardinality(v_v26_bad_keys) = 0
                AND NOT EXISTS (SELECT 1 FROM jsonb_each(v_v26_rpc->'tables') e WHERE (e.value)::boolean IS NOT TRUE)
               THEN 'PASS' ELSE 'FAIL' END,
          CASE WHEN cardinality(v_v26_bad_keys) = 0
               THEN 'All 15 live catalog booleans = true; version=26.2.0'
               ELSE 'Failed keys: ' || array_to_string(v_v26_bad_keys, ',') END);
END $$;

-- ----------------------------------------------------------------------------
-- SECTION B: 3 Active Positive/Negative Probes Inside Top-Level SAVEPOINT
--            Unconditionally rolled back to SAVEPOINT before final COMMIT!
-- ----------------------------------------------------------------------------
SAVEPOINT bizbox_v26_2_active_probes;

DO $$
DECLARE
  v_trg_exists boolean;
  v_audit_id uuid;
  v_upd_blocked boolean := false;
  v_del_blocked boolean := false;
  v_site_id uuid;
  v_org_a uuid := '00000000-0000-4000-8000-00000000aa01';
  v_org_b uuid := '00000000-0000-4000-8000-00000000bb02';
  v_owner_a uuid := '11111111-1111-4111-8111-11111111aa01';
  v_rev_fk_blocked boolean := false;
  v_dom_fk_blocked boolean := false;
  v_lead_fk_blocked boolean := false;
  v_null_rev_blocked boolean := false;
  v_self_rev_blocked boolean := false;
  v_short_note_blocked boolean := false;
BEGIN
  -- Probe 1: Active immutability test on v26_website_audit_logs trigger
  SELECT EXISTS (
    SELECT 1 FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace n ON n.oid = c.relnamespace JOIN pg_proc p ON p.oid = t.tgfoid
     WHERE n.nspname = 'public' AND c.relname = 'v26_website_audit_logs' AND t.tgname = 'trg_v26_audit_no_update' AND NOT t.tgisinternal AND p.proname = 'v26_block_audit_mutation'
  ) INTO v_trg_exists;
  IF NOT v_trg_exists THEN
    RAISE EXCEPTION 'ACTIVE PROBE FAILED: Trigger trg_v26_audit_no_update missing on public.v26_website_audit_logs.';
  END IF;

  INSERT INTO public.v26_website_audit_logs (actor_id, actor_role, action, outcome, detail)
  VALUES ('prod-mig-probe-v26-2', 'verifier', 'immutability_probe', 'simulated', 'savepoint-rollback-only')
  RETURNING id INTO v_audit_id;

  BEGIN
    UPDATE public.v26_website_audit_logs SET detail = 'tampered' WHERE id = v_audit_id;
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM LIKE '%v26_website_audit_logs is append-only%' THEN v_upd_blocked := true; END IF;
  END;
  BEGIN
    DELETE FROM public.v26_website_audit_logs WHERE id = v_audit_id;
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM LIKE '%v26_website_audit_logs is append-only%' THEN v_del_blocked := true; END IF;
  END;
  IF NOT (v_upd_blocked AND v_del_blocked) THEN
    RAISE EXCEPTION 'ACTIVE PROBE FAILED: trg_v26_audit_no_update did not block UPDATE/DELETE (upd=%, del=%).', v_upd_blocked, v_del_blocked;
  END IF;

  -- Probe 2: Active cross-tenant composite FK tests (revisions, domains, leads)
  INSERT INTO public.v26_business_websites (org_id, idempotency_key, slug, template_id, org_approved)
  VALUES (v_org_a, 'prod-mig-fk-probe-001', 'prod-mig-fk-probe-001', 'corporate', true)
  RETURNING id INTO v_site_id;

  BEGIN
    INSERT INTO public.v26_website_revisions (website_id, org_id, revision_number, template_id, cms_content, saved_by)
    VALUES (v_site_id, v_org_b, 1, 'corporate', '{}'::jsonb, 'attacker');
  EXCEPTION WHEN foreign_key_violation THEN
    v_rev_fk_blocked := true;
  END;
  BEGIN
    INSERT INTO public.v26_website_domains (website_id, org_id, domain_name, verification_token)
    VALUES (v_site_id, v_org_b, 'cross-tenant-probe.example.vn', 'tok-test');
  EXCEPTION WHEN foreign_key_violation THEN
    v_dom_fk_blocked := true;
  END;
  BEGIN
    INSERT INTO public.v26_website_leads (website_id, org_id, sender_name, message, consent_granted)
    VALUES (v_site_id, v_org_b, 'Attacker', 'Cross-tenant probe', true);
  EXCEPTION WHEN foreign_key_violation THEN
    v_lead_fk_blocked := true;
  END;
  IF NOT (v_rev_fk_blocked AND v_dom_fk_blocked AND v_lead_fk_blocked) THEN
    RAISE EXCEPTION 'ACTIVE PROBE FAILED: Cross-tenant FK not blocked (rev=%, dom=%, lead=%).', v_rev_fk_blocked, v_dom_fk_blocked, v_lead_fk_blocked;
  END IF;

  -- Probe 3: Active independent reviewer approval guard tests on v24_onboarding_applications
  BEGIN
    INSERT INTO public.v24_onboarding_applications (idempotency_key, owner_user_id, form_id, form_slug, applicant_email, workflow_status, reviewed_by, reviewed_at, review_note, is_demo)
    VALUES ('prod-mig-rev-null', v_owner_a, 'OB01', 'buyer', 'a@example.vn', 'approved', NULL, now(), 'Valid evidence', false);
  EXCEPTION WHEN check_violation THEN
    v_null_rev_blocked := true;
  END;
  BEGIN
    INSERT INTO public.v24_onboarding_applications (idempotency_key, owner_user_id, form_id, form_slug, applicant_email, workflow_status, reviewed_by, reviewed_at, review_note, is_demo)
    VALUES ('prod-mig-rev-self', v_owner_a, 'OB01', 'buyer', 'a@example.vn', 'approved', v_owner_a, now(), 'Valid evidence', false);
  EXCEPTION WHEN check_violation THEN
    v_self_rev_blocked := true;
  END;
  BEGIN
    INSERT INTO public.v24_onboarding_applications (idempotency_key, owner_user_id, form_id, form_slug, applicant_email, workflow_status, reviewed_by, reviewed_at, review_note, is_demo)
    VALUES ('prod-mig-rev-short', v_owner_a, 'OB01', 'buyer', 'a@example.vn', 'approved', v_org_b, now(), 'ok', false);
  EXCEPTION WHEN check_violation THEN
    v_short_note_blocked := true;
  END;
  IF NOT (v_null_rev_blocked AND v_self_rev_blocked AND v_short_note_blocked) THEN
    RAISE EXCEPTION 'ACTIVE PROBE FAILED: Independent reviewer guard failed (null=%, self=%, short=%).', v_null_rev_blocked, v_self_rev_blocked, v_short_note_blocked;
  END IF;

  RAISE NOTICE 'ACTIVE PROBES PASSED inside SAVEPOINT bizbox_v26_2_active_probes. Rolling back synthetic test records.';
END $$;

ROLLBACK TO SAVEPOINT bizbox_v26_2_active_probes;
RELEASE SAVEPOINT bizbox_v26_2_active_probes;

-- ----------------------------------------------------------------------------
-- SECTION C: Post-Savepoint Cleanup Verification, Final Schema Count & Gate
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  v_target_tables text[] := ARRAY[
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
  v_target_fns text[] := ARRAY[
    'bizbox_v25_readiness_check',
    'bizbox_v26_readiness_check',
    'v26_block_audit_mutation'
  ];
  v_tbl text;
  v_cnt bigint;
  v_total_synthetic bigint := 0;
  v_public_table_count integer;
  v_new_table_count integer;
  v_new_fn_count integer;
  v_pass_count integer;
  v_warn_count integer;
  v_fail_count integer;
  v_row record;
BEGIN
  -- Record the 3 active probe passes (since any probe failure aborted before reaching here)
  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES
    ('TRIGGER:trg_v26_audit_no_update', 'PASS', 'Active probe passed inside SAVEPOINT (UPDATE/DELETE blocked) and rolled back'),
    ('TENANT_FK:cross_org_blocked', 'PASS', 'Active probe passed inside SAVEPOINT (revisions/domains/leads FK blocked) and rolled back'),
    ('REVIEWER_GUARD:chk_v26_2_independent_reviewer', 'PASS', 'Active probe passed inside SAVEPOINT (null/self/short blocked) and rolled back');

  -- Confirm ZERO synthetic test rows persist across all 17 brand-new tables
  FOREACH v_tbl IN ARRAY v_target_tables LOOP
    EXECUTE format('SELECT count(*) FROM public.%I', v_tbl) INTO v_cnt;
    v_total_synthetic := v_total_synthetic + v_cnt;
  END LOOP;

  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('SAVEPOINT_CLEANUP:zero_synthetic_rows',
          CASE WHEN v_total_synthetic = 0 THEN 'PASS' ELSE 'FAIL' END,
          format('Total rows across all 17 new tables after ROLLBACK TO SAVEPOINT = %s', v_total_synthetic));

  -- Confirm final public base table count = 107 (90 baseline + 17 new)
  SELECT count(*) INTO v_public_table_count
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relkind = 'r';

  SELECT count(*) INTO v_new_table_count
    FROM unnest(v_target_tables) t
   WHERE to_regclass('public.' || quote_ident(t)) IS NOT NULL;

  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('SCHEMA_COUNT:final_107_public_tables',
          CASE WHEN v_public_table_count = 107 AND v_new_table_count = 17 THEN 'PASS' ELSE 'FAIL' END,
          format('public_tables=%s (expected 107), new_tables=%s (expected 17)', v_public_table_count, v_new_table_count));

  -- Confirm all 3 target functions exist
  SELECT count(*) INTO v_new_fn_count
    FROM unnest(v_target_fns) f
   WHERE EXISTS (
     SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = f
        AND pg_get_function_identity_arguments(p.oid) = ''
   );

  INSERT INTO bizbox_prod_mig_report(check_code, status, detail)
  VALUES ('SCHEMA_COUNT:final_3_target_functions',
          CASE WHEN v_new_fn_count = 3 THEN 'PASS' ELSE 'FAIL' END,
          format('target_functions=%s (expected 3)', v_new_fn_count));

  -- Final Gate: ABORT ENTIRE TRANSACTION if ANY FAIL OR ANY WARN > 0
  SELECT count(*) FILTER (WHERE status = 'PASS'),
         count(*) FILTER (WHERE status = 'WARN'),
         count(*) FILTER (WHERE status = 'FAIL')
    INTO v_pass_count, v_warn_count, v_fail_count
    FROM bizbox_prod_mig_report;

  RAISE NOTICE '=== BIZBOX V26.2 PRODUCTION MIGRATION 14–18 REPORT: PASS=% WARN=% FAIL=% ===',
               v_pass_count, v_warn_count, v_fail_count;
  FOR v_row IN SELECT seq, check_code, status, detail FROM bizbox_prod_mig_report ORDER BY seq LOOP
    RAISE NOTICE '[%] % — % : %', lpad(v_row.seq::text, 3, '0'), v_row.status, v_row.check_code, v_row.detail;
  END LOOP;

  IF v_fail_count > 0 OR v_warn_count > 0 THEN
    RAISE EXCEPTION 'PRODUCTION MIGRATION ABORTED: WARN=% FAIL=%. Entire atomic transaction rolled back.',
                    v_warn_count, v_fail_count;
  END IF;
END $$;

-- Summary result sets visible in Supabase SQL Editor prior to COMMIT
SELECT seq, check_code, status, detail
  FROM bizbox_prod_mig_report
 ORDER BY seq;

SELECT
  count(*) FILTER (WHERE status = 'PASS') AS pass_count,
  count(*) FILTER (WHERE status = 'WARN') AS warn_count,
  count(*) FILTER (WHERE status = 'FAIL') AS fail_count
FROM bizbox_prod_mig_report;

-- FINAL ATOMIC COMMIT (temp report table drops automatically via ON COMMIT DROP)
COMMIT;
