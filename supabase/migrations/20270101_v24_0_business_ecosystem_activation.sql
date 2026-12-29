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
