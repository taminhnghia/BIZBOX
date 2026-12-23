-- BIZBOX 360 V12.2 Ecosystem Completion — Additive Migration (Phases 211–228)
-- Preserves all V2, V11, and V12.0 tables and adds:
--   - Office & Space bookings with transactional double-booking exclusion constraint
--   - Commerce RFQs, Data Acquisition Queue, Network Referrals
--   - Business Trust 2.0 verified reviews (duplicate-protected)
--   - Community Events V2
--   - Simulated Revenue Engine 2.0 & Segregated Fund Ledgers (strictly simulated flags)
--   - Ecosystem Webhook Idempotency

CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS public.v122_commerce_rfqs (
  rfq_id text PRIMARY KEY,
  org_id text NOT NULL,
  visibility text NOT NULL CHECK (visibility IN ('public', 'private')),
  stage text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.v122_commerce_rfqs ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_acquisition_queue (
  record_id text PRIMARY KEY,
  domain_id text NOT NULL,
  verification_status text NOT NULL CHECK (verification_status IN ('DEMO', 'PUBLIC_REFERENCE', 'PENDING_VERIFICATION', 'VERIFIED')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.v122_acquisition_queue ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_network_referrals (
  referral_id text PRIMARY KEY,
  org_id text NOT NULL,
  stage text NOT NULL,
  consent_obtained boolean NOT NULL DEFAULT false,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.v122_network_referrals ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_space_bookings (
  booking_id text PRIMARY KEY,
  space_id text NOT NULL,
  tenant_org_id text NOT NULL,
  landlord_org_id text NOT NULL,
  during tstzrange NOT NULL,
  stage text NOT NULL,
  broker_status text NOT NULL DEFAULT 'none' CHECK (broker_status IN ('none', 'attributed', 'approved', 'disputed')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  EXCLUDE USING gist (
    space_id WITH =,
    during WITH &&
  ) WHERE (stage IN ('reserved', 'contracted', 'handover', 'service_management', 'renewal'))
);
ALTER TABLE public.v122_space_bookings ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_trust_reviews (
  review_id text PRIMARY KEY,
  target_profile_id text NOT NULL,
  reviewer_org_id text NOT NULL,
  transaction_ref text NOT NULL,
  dimension text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  moderation_status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (target_profile_id, reviewer_org_id, transaction_ref, dimension)
);
ALTER TABLE public.v122_trust_reviews ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_community_events (
  event_id text PRIMARY KEY,
  org_id text NOT NULL,
  event_type text NOT NULL,
  stage text NOT NULL,
  event_date date NOT NULL,
  capacity integer NOT NULL CHECK (capacity >= 0),
  medical_records_collected boolean NOT NULL DEFAULT false CHECK (medical_records_collected = false),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.v122_community_events ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_simulated_revenue (
  entry_id text PRIMARY KEY,
  recognition_key text NOT NULL UNIQUE,
  stream_code text NOT NULL,
  gross_vnd bigint NOT NULL CHECK (gross_vnd >= 0),
  refunds_vnd bigint NOT NULL CHECK (refunds_vnd >= 0),
  direct_cost_vnd bigint NOT NULL CHECK (direct_cost_vnd >= 0),
  operating_cost_vnd bigint NOT NULL CHECK (operating_cost_vnd >= 0),
  simulated_only boolean NOT NULL DEFAULT true CHECK (simulated_only = true),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.v122_simulated_revenue ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_simulated_fund_ledgers (
  entry_id text PRIMARY KEY,
  ledger_id text NOT NULL CHECK (ledger_id IN ('operating_reserve', 'recognition_rewards', 'community_development', 'social_impact_csr')),
  period text NOT NULL,
  amount_vnd bigint NOT NULL CHECK (amount_vnd >= 0),
  maker_actor_id text NOT NULL,
  checker_actor_id text,
  evidence_ref text NOT NULL,
  status text NOT NULL CHECK (status IN ('draft', 'approved_simulated', 'rejected')),
  real_payout_enabled boolean NOT NULL DEFAULT false CHECK (real_payout_enabled = false),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (checker_actor_id IS NULL OR checker_actor_id <> maker_actor_id)
);
ALTER TABLE public.v122_simulated_fund_ledgers ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.v122_webhook_idempotency (
  event_id text PRIMARY KEY,
  connector_id text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.v122_webhook_idempotency ENABLE ROW LEVEL SECURITY;

-- Baseline tenant isolation RLS policies using JWT org_id claim
CREATE POLICY v122_rfq_org_isolation ON public.v122_commerce_rfqs
  FOR ALL USING (org_id = current_setting('app.org_id', true) OR visibility = 'public');

CREATE POLICY v122_referral_org_isolation ON public.v122_network_referrals
  FOR ALL USING (org_id = current_setting('app.org_id', true));

CREATE POLICY v122_booking_org_isolation ON public.v122_space_bookings
  FOR ALL USING (tenant_org_id = current_setting('app.org_id', true) OR landlord_org_id = current_setting('app.org_id', true));
