-- =============================================================================
-- BIZBOX 360 V13.0 — International Business Ecosystem Migration
-- File: supabase/migrations/20261224_v13_0_international_ecosystem.sql
-- Type: Additive, Reversible, Tenant-Isolated (RLS)
--
-- SAFETY NOTES:
-- 1. Does NOT drop or mutate existing V1–V12.2 columns or records.
-- 2. Stores user display preferences (locale, country, currency, timezone)
--    strictly separate from transaction currencies.
-- 3. Never stores fabricated exchange rates or live payment credentials.
-- 4. Protected with PostgreSQL Row-Level Security (RLS).
--
-- ROLLBACK (run manually only if reverting V13.0 before production writes):
--   DROP TABLE IF EXISTS public.vn_korea_inquiries;
--   DROP TABLE IF EXISTS public.global_company_profiles;
--   DROP TABLE IF EXISTS public.user_locale_preferences;
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.user_locale_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'vi' CHECK (locale IN ('vi', 'en', 'zh', 'ja', 'ko')),
  country_code CHAR(2) NOT NULL DEFAULT 'VN',
  display_currency TEXT NOT NULL DEFAULT 'VND' CHECK (display_currency IN ('VND', 'USD', 'CNY', 'JPY', 'KRW')),
  time_zone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_locale_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_locale_prefs_self_select ON public.user_locale_preferences;
CREATE POLICY user_locale_prefs_self_select
  ON public.user_locale_preferences FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS user_locale_prefs_self_upsert ON public.user_locale_preferences;
CREATE POLICY user_locale_prefs_self_upsert
  ON public.user_locale_preferences FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.global_company_profiles (
  id TEXT PRIMARY KEY,
  org_id TEXT,
  legal_name TEXT NOT NULL,
  localized_names JSONB NOT NULL DEFAULT '{}'::jsonb,
  country_code CHAR(2) NOT NULL,
  province_or_region TEXT NOT NULL,
  city TEXT NOT NULL,
  industrial_zone TEXT,
  sector TEXT NOT NULL,
  business_type TEXT NOT NULL CHECK (
    business_type IN (
      'manufacturer',
      'supplier',
      'distributor',
      'trading_company',
      'oem_odm',
      'industrial_park',
      'office_operator',
      'brand_owner'
    )
  ),
  corridors TEXT[] NOT NULL DEFAULT ARRAY['VN-KR'],
  supported_languages TEXT[] NOT NULL DEFAULT ARRAY['vi', 'en'],
  localized_summaries JSONB NOT NULL DEFAULT '{}'::jsonb,
  verification_status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (
    verification_status IN ('verified', 'pending_verification', 'insufficient_evidence')
  ),
  consent_public_contact BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_global_company_country ON public.global_company_profiles (country_code);
CREATE INDEX IF NOT EXISTS idx_global_company_corridors ON public.global_company_profiles USING GIN (corridors);
CREATE INDEX IF NOT EXISTS idx_global_company_localized_names ON public.global_company_profiles USING GIN (localized_names);

ALTER TABLE public.global_company_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS global_companies_public_read ON public.global_company_profiles;
CREATE POLICY global_companies_public_read
  ON public.global_company_profiles FOR SELECT
  USING (verification_status IN ('verified', 'pending_verification', 'insufficient_evidence'));

DROP POLICY IF EXISTS global_companies_org_write ON public.global_company_profiles;
CREATE POLICY global_companies_org_write
  ON public.global_company_profiles FOR ALL
  USING (org_id IS NOT NULL AND org_id = current_setting('app.current_org_id', true))
  WITH CHECK (org_id IS NOT NULL AND org_id = current_setting('app.current_org_id', true));

CREATE TABLE IF NOT EXISTS public.vn_korea_inquiries (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  corridor TEXT NOT NULL DEFAULT 'VN-KR' CHECK (corridor IN ('VN-KR', 'VN-JP', 'VN-CN', 'VN-US')),
  purpose TEXT NOT NULL,
  target_company_id TEXT NOT NULL REFERENCES public.global_company_profiles(id) ON DELETE RESTRICT,
  sender_language TEXT NOT NULL CHECK (sender_language IN ('vi', 'en', 'zh', 'ja', 'ko')),
  target_language TEXT NOT NULL CHECK (target_language IN ('vi', 'en', 'zh', 'ja', 'ko')),
  original_message TEXT NOT NULL,
  translated_preview TEXT,
  consent_given BOOLEAN NOT NULL CHECK (consent_given = TRUE),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'reviewed', 'closed')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vnkr_inquiries_org ON public.vn_korea_inquiries (org_id);
CREATE INDEX IF NOT EXISTS idx_vnkr_inquiries_target ON public.vn_korea_inquiries (target_company_id);

ALTER TABLE public.vn_korea_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS vnkr_inquiries_tenant_isolation ON public.vn_korea_inquiries;
CREATE POLICY vnkr_inquiries_tenant_isolation
  ON public.vn_korea_inquiries FOR ALL
  USING (org_id = current_setting('app.current_org_id', true))
  WITH CHECK (org_id = current_setting('app.current_org_id', true));
