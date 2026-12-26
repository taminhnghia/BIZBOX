-- =============================================================================
-- BIZBOX 360 V11.0 — Supabase PostgreSQL Schema Migration (Phases 141–175)
-- File: supabase/migrations/20261223_bizbox_v11_schema.sql
-- Safe to run incrementally after 20261222_bizbox_v2_schema.sql.
-- Enables strict Row-Level Security (RLS) and tenant isolation by org_id.
-- Backup note: Enable daily PITR / pg_dump encrypted snapshots before CONNECTED_MODE.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Helper functions for JWT tenant & role extraction (server-controlled app_metadata only; NEVER user_metadata or top-level role)
CREATE OR REPLACE FUNCTION public.bizbox_current_org_id()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'org_id', ''),
    NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'org_id', ''),
    ''
  );
$$;

CREATE OR REPLACE FUNCTION public.bizbox_current_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE(
    NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'bizbox_role', ''),
    NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'role', ''),
    'viewer'
  );
$$;

CREATE OR REPLACE FUNCTION public.bizbox_is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT public.bizbox_current_role() IN ('platform_admin', 'super_admin', 'data_steward');
$$;

-- 2. Master Data Domains & Industry Taxonomy (MD01–MD40)
CREATE TABLE IF NOT EXISTS public.master_data_domains (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_vi TEXT NOT NULL,
  domain_group TEXT NOT NULL,
  canonical_repository TEXT NOT NULL,
  schema_version TEXT NOT NULL DEFAULT '11.0',
  importable BOOLEAN NOT NULL DEFAULT true,
  classification_default TEXT NOT NULL CHECK (classification_default IN (
    'VERIFIED','OWNER_MANAGED','PUBLIC_REFERENCE','PENDING_VERIFICATION','DEMO','ARCHIVED'
  )),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.industry_sectors (
  code TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  label_vi TEXT NOT NULL,
  label_en TEXT NOT NULL,
  label_zh TEXT NOT NULL,
  label_ja TEXT NOT NULL,
  sector_group TEXT NOT NULL,
  vsic_reference_note TEXT NOT NULL,
  subcategories JSONB NOT NULL DEFAULT '[]'::jsonb,
  classification TEXT NOT NULL DEFAULT 'PUBLIC_REFERENCE'
);

-- 3. Entities with Verification State Machine & Tenant Isolation
CREATE TABLE IF NOT EXISTS public.v11_companies (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  legal_name TEXT NOT NULL,
  trading_name TEXT NOT NULL,
  tax_code TEXT,
  city TEXT NOT NULL,
  industry_slug TEXT REFERENCES public.industry_sectors(slug),
  verification_state TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_state IN ('unverified','pending_review','verified','rejected','expired','archived')),
  verification_evidence_ref TEXT,
  classification TEXT NOT NULL DEFAULT 'DEMO',
  source_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_v11_companies_org ON public.v11_companies(org_id);
CREATE INDEX IF NOT EXISTS idx_v11_companies_industry ON public.v11_companies(industry_slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_v11_companies_tax ON public.v11_companies(tax_code) WHERE tax_code IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.v11_entrepreneurs (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  person_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  title TEXT,
  expertise JSONB NOT NULL DEFAULT '[]'::jsonb,
  consent_confirmed BOOLEAN NOT NULL DEFAULT false CHECK (consent_confirmed = true),
  consent_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  share_phone_public BOOLEAN NOT NULL DEFAULT false,
  classification TEXT NOT NULL DEFAULT 'DEMO',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_v11_entrepreneurs_org ON public.v11_entrepreneurs(org_id);

CREATE TABLE IF NOT EXISTS public.v11_brands (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  origin_country TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  industry_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
  mall_verified BOOLEAN NOT NULL DEFAULT false,
  asset_status TEXT NOT NULL DEFAULT 'awaiting_approved_assets',
  authorization_doc_ref TEXT,
  source_url TEXT,
  classification TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
  CHECK (mall_verified = false OR (source_url IS NOT NULL AND authorization_doc_ref IS NOT NULL)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.v11_factories (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  name TEXT NOT NULL,
  industry_slug TEXT REFERENCES public.industry_sectors(slug),
  province TEXT NOT NULL,
  industrial_park TEXT,
  oem_odm BOOLEAN NOT NULL DEFAULT false,
  verification_state TEXT NOT NULL DEFAULT 'unverified',
  classification TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
  source_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. High-Capacity Product & Service Catalog (3,000+ SKUs, 500+ Services)
CREATE TABLE IF NOT EXISTS public.v11_canonical_products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  brand_id TEXT REFERENCES public.v11_brands(id),
  category TEXT NOT NULL,
  industry_slug TEXT REFERENCES public.industry_sectors(slug),
  short_spec TEXT,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending_review','approved','rejected','archived')),
  classification TEXT NOT NULL DEFAULT 'DEMO',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_v11_products_cat ON public.v11_canonical_products(category);
CREATE INDEX IF NOT EXISTS idx_v11_products_status ON public.v11_canonical_products(status);

CREATE TABLE IF NOT EXISTS public.v11_supplier_offers (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  product_id TEXT NOT NULL REFERENCES public.v11_canonical_products(id),
  sku TEXT UNIQUE NOT NULL,
  supplier_role TEXT NOT NULL CHECK (supplier_role IN ('manufacturer','authorized_distributor','brand_owner','trading_company')),
  channel TEXT NOT NULL CHECK (channel IN ('mall','factory','trading','clearance')),
  unit_price_vnd BIGINT NOT NULL CHECK (unit_price_vnd > 0),
  wholesale_tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  moq INTEGER NOT NULL CHECK (moq > 0),
  stock_qty INTEGER NOT NULL CHECK (stock_qty >= 0),
  delivery_fee_vnd BIGINT NOT NULL DEFAULT 0 CHECK (delivery_fee_vnd >= 0),
  warranty_months INTEGER NOT NULL DEFAULT 0 CHECK (warranty_months >= 0),
  brand_auth_doc_ref TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_v11_offers_org ON public.v11_supplier_offers(org_id);
CREATE INDEX IF NOT EXISTS idx_v11_offers_product ON public.v11_supplier_offers(product_id);
CREATE INDEX IF NOT EXISTS idx_v11_offers_role ON public.v11_supplier_offers(supplier_role);

CREATE TABLE IF NOT EXISTS public.v11_services (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  pricing_model TEXT NOT NULL,
  base_price_vnd BIGINT NOT NULL CHECK (base_price_vnd >= 0),
  sla TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  classification TEXT NOT NULL DEFAULT 'DEMO',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_v11_services_cat ON public.v11_services(category);
CREATE INDEX IF NOT EXISTS idx_v11_services_org ON public.v11_services(org_id);

-- 5. Persistent Idempotency, Rate Limits & Immutable Audit Logs
CREATE TABLE IF NOT EXISTS public.api_idempotency_keys (
  idempotency_key TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  request_fingerprint TEXT NOT NULL,
  response_status INTEGER NOT NULL,
  response_payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours')
);
CREATE INDEX IF NOT EXISTS idx_idempotency_expires ON public.api_idempotency_keys(expires_at);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('allowed','denied','error','simulated')),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_org_time ON public.audit_logs(org_id, created_at DESC);

-- 6. Simulated Reserve & Reward Ledgers (NO real money or disbursements)
CREATE TABLE IF NOT EXISTS public.simulated_reserve_ledger (
  entry_id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  fund_code TEXT NOT NULL,
  delta_vnd BIGINT NOT NULL,
  reason TEXT NOT NULL,
  evidence_ref TEXT NOT NULL,
  prev_hash TEXT NOT NULL,
  entry_hash TEXT NOT NULL,
  simulated_only BOOLEAN NOT NULL DEFAULT true CHECK (simulated_only = true),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.integration_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL,
  connector_id TEXT NOT NULL,
  contract_version TEXT NOT NULL,
  scopes JSONB NOT NULL DEFAULT '[]'::jsonb,
  granted_by TEXT NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, connector_id)
);

-- 7. Row-Level Security (RLS) Enforcement
ALTER TABLE public.v11_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v11_entrepreneurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v11_brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v11_factories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v11_canonical_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v11_supplier_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v11_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_idempotency_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulated_reserve_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_consents ENABLE ROW LEVEL SECURITY;

-- Tenant isolation policies (idempotent; audit_logs.org_id cast to text for compatibility with V2 UUID column)
DROP POLICY IF EXISTS companies_tenant_select ON public.v11_companies;
CREATE POLICY companies_tenant_select ON public.v11_companies
  FOR SELECT USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin() OR classification IN ('VERIFIED','PUBLIC_REFERENCE'));

DROP POLICY IF EXISTS companies_tenant_write ON public.v11_companies;
CREATE POLICY companies_tenant_write ON public.v11_companies
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin())
  WITH CHECK (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

DROP POLICY IF EXISTS entrepreneurs_consent_select ON public.v11_entrepreneurs;
CREATE POLICY entrepreneurs_consent_select ON public.v11_entrepreneurs
  FOR SELECT USING ((consent_confirmed = true AND classification IN ('VERIFIED','DEMO')) OR org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

DROP POLICY IF EXISTS offers_tenant_write ON public.v11_supplier_offers;
CREATE POLICY offers_tenant_write ON public.v11_supplier_offers
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin())
  WITH CHECK (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

DROP POLICY IF EXISTS services_tenant_write ON public.v11_services;
CREATE POLICY services_tenant_write ON public.v11_services
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin())
  WITH CHECK (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

DROP POLICY IF EXISTS idempotency_tenant_isolation ON public.api_idempotency_keys;
CREATE POLICY idempotency_tenant_isolation ON public.api_idempotency_keys
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin())
  WITH CHECK (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

DROP POLICY IF EXISTS audit_logs_read_admin_or_own ON public.audit_logs;
CREATE POLICY audit_logs_read_admin_or_own ON public.audit_logs
  FOR SELECT USING (org_id::text = public.bizbox_current_org_id() OR public.bizbox_is_admin());

DROP POLICY IF EXISTS reserve_ledger_tenant_read ON public.simulated_reserve_ledger;
CREATE POLICY reserve_ledger_tenant_read ON public.simulated_reserve_ledger
  FOR SELECT USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());

DROP POLICY IF EXISTS integration_consents_tenant ON public.integration_consents;
CREATE POLICY integration_consents_tenant ON public.integration_consents
  FOR ALL USING (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin())
  WITH CHECK (org_id = public.bizbox_current_org_id() OR public.bizbox_is_admin());
