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
