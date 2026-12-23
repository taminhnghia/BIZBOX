-- =============================================================================
-- BIZBOX 360 V12.0 — Production Foundation, Super ID & Durable Governance Schema
-- Compatible with 20261222_bizbox_v2_schema.sql and 20261223_bizbox_v11_schema.sql
-- Safe to apply in CONNECTED_STAGING / PRODUCTION_MODE on Supabase PostgreSQL.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.v12_super_accounts (
  person_id TEXT PRIMARY KEY,
  auth_user_id UUID UNIQUE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  preferred_locale TEXT NOT NULL DEFAULT 'vi' CHECK (preferred_locale IN ('vi', 'en', 'zh', 'ja')),
  privacy_consent_at TIMESTAMPTZ,
  terms_consent_at TIMESTAMPTZ,
  directory_consent BOOLEAN NOT NULL DEFAULT FALSE,
  marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  deletion_requested_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.v12_org_profiles (
  org_id TEXT PRIMARY KEY,
  legal_name TEXT NOT NULL,
  trading_name TEXT NOT NULL,
  tax_code TEXT,
  account_type TEXT NOT NULL CHECK (account_type IN (
    'individual_buyer',
    'corporate_buyer',
    'manufacturer',
    'brand_owner',
    'authorized_distributor',
    'trading_company',
    'service_provider',
    'office_landlord',
    'broker',
    'entrepreneur',
    'business_association'
  )),
  city TEXT NOT NULL,
  verification_state TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_state IN (
    'unverified', 'pending_review', 'verified', 'rejected', 'expired', 'archived'
  )),
  evidence_ref TEXT,
  completeness_score INTEGER NOT NULL DEFAULT 0 CHECK (completeness_score BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT v12_verified_requires_evidence CHECK (
    verification_state <> 'verified' OR (evidence_ref IS NOT NULL AND length(trim(evidence_ref)) >= 4)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_v12_org_profiles_tax_code
  ON public.v12_org_profiles (tax_code)
  WHERE tax_code IS NOT NULL AND length(trim(tax_code)) > 0;

CREATE TABLE IF NOT EXISTS public.v12_org_memberships (
  membership_id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL REFERENCES public.v12_super_accounts(person_id) ON DELETE CASCADE,
  org_id TEXT NOT NULL REFERENCES public.v12_org_profiles(org_id) ON DELETE CASCADE,
  role_code TEXT NOT NULL CHECK (role_code IN (
    'platform_admin', 'data_steward', 'org_admin', 'buyer', 'seller', 'auditor', 'viewer'
  )),
  status TEXT NOT NULL CHECK (status IN ('invited', 'pending_approval', 'active', 'suspended', 'revoked')),
  invited_by TEXT,
  approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (person_id, org_id),
  CONSTRAINT v12_membership_maker_checker CHECK (
    role_code <> 'org_admin' OR approved_by IS NULL OR approved_by <> person_id
  )
);

CREATE TABLE IF NOT EXISTS public.v12_org_invitations (
  invite_id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES public.v12_org_profiles(org_id) ON DELETE CASCADE,
  invitee_email TEXT NOT NULL,
  role_code TEXT NOT NULL CHECK (role_code IN ('org_admin', 'buyer', 'seller', 'auditor', 'viewer')),
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.v12_workflow_instances (
  instance_id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  workflow_type TEXT NOT NULL,
  current_state TEXT NOT NULL,
  requester_actor TEXT NOT NULL,
  checker_actor TEXT,
  evidence_ref TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.v12_transaction_records (
  order_id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  catalog_version TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'VND',
  total_gmv_vnd BIGINT NOT NULL CHECK (total_gmv_vnd >= 0),
  grand_total_vnd BIGINT NOT NULL CHECK (grand_total_vnd >= 0),
  requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
  demo_only BOOLEAN NOT NULL DEFAULT FALSE,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_v12_transactions_org_created
  ON public.v12_transaction_records (org_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.v12_consent_logs (
  consent_id TEXT PRIMARY KEY,
  person_id TEXT NOT NULL REFERENCES public.v12_super_accounts(person_id) ON DELETE CASCADE,
  org_id TEXT,
  consent_type TEXT NOT NULL CHECK (consent_type IN ('privacy', 'terms', 'directory', 'ecosystem_share', 'marketing')),
  granted BOOLEAN NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.v12_account_deletion_requests (
  request_id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  org_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'scheduled', 'cancelled')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_after_date DATE NOT NULL,
  simulated_only BOOLEAN NOT NULL DEFAULT FALSE
);

-- Enable Row-Level Security (RLS) on all V12 tables
ALTER TABLE public.v12_super_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v12_org_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v12_org_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v12_org_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v12_workflow_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v12_transaction_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v12_consent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v12_account_deletion_requests ENABLE ROW LEVEL SECURITY;

-- Strict tenant & actor isolation policies (reusing V11 helpers)
CREATE POLICY v12_accounts_self_or_admin ON public.v12_super_accounts
  FOR ALL USING (auth_user_id = auth.uid() OR public.bizbox_is_admin());

CREATE POLICY v12_org_profiles_tenant_read ON public.v12_org_profiles
  FOR SELECT USING (org_id = public.bizbox_current_org_id() OR verification_state = 'verified' OR public.bizbox_is_admin());

CREATE POLICY v12_org_profiles_tenant_write ON public.v12_org_profiles
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

CREATE POLICY v12_memberships_tenant_iso ON public.v12_org_memberships
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

CREATE POLICY v12_invitations_tenant_iso ON public.v12_org_invitations
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

CREATE POLICY v12_workflows_tenant_iso ON public.v12_workflow_instances
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

CREATE POLICY v12_transactions_tenant_iso ON public.v12_transaction_records
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

CREATE POLICY v12_consents_self_or_admin ON public.v12_consent_logs
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.v12_super_accounts a
      WHERE a.person_id = v12_consent_logs.person_id
        AND (a.auth_user_id = auth.uid() OR public.bizbox_is_admin())
    )
  );

CREATE POLICY v12_deletions_tenant_iso ON public.v12_account_deletion_requests
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());
