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
