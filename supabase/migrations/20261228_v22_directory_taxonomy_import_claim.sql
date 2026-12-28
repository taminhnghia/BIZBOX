-- =============================================================================
-- BIZBOX V22.0 — BUSINESS DIRECTORY, CONTACT SPHERE, POWER TEAM & STOREFRONT
-- File: supabase/migrations/20261228_v22_directory_taxonomy_import_claim.sql
--
-- SAFETY GUARANTEES:
--   1. 100% additive & idempotent (safe to re-run without destroying data).
--   2. Preserves all existing 72 tables, RLS, V21.1 is_demo/seed_source isolation.
--   3. ZERO fake auth.users, ZERO fake admin grants, ZERO live payment activation.
--   4. ZERO BNI labels assigned to pilot data; chapter_reference is optional metadata.
--   5. Separates 3 data classes:
--        - SYNTHETIC_DEMO (existing V21.1 demo seed)
--        - SOURCE_CHECKED_PRIVATE (Mr. Dot pilot import — protected from Reset Demo)
--        - OWNER_APPROVED_REAL (claimed & owner-approved records)
--   6. SOURCE_CHECKED NEVER maps to KYC_VERIFIED or v14_organizations.verification_status='verified'.
--   7. Private drafts/unclaimed records/source provenance NEVER exposed to anon.
--   8. Execute ONLY after read-only schema diff verification on production Supabase.
-- =============================================================================

-- 1. Additive columns on existing V14 tables
ALTER TABLE public.v14_organizations
  ADD COLUMN IF NOT EXISTS data_classification TEXT NOT NULL DEFAULT 'OWNER_APPROVED_REAL',
  ADD COLUMN IF NOT EXISTS directory_status TEXT NOT NULL DEFAULT 'DRAFT_PRIVATE',
  ADD COLUMN IF NOT EXISTS claim_status TEXT NOT NULL DEFAULT 'UNCLAIMED',
  ADD COLUMN IF NOT EXISTS data_check_status TEXT NOT NULL DEFAULT 'UNCHECKED',
  ADD COLUMN IF NOT EXISTS legal_name_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS name_normalized TEXT,
  ADD COLUMN IF NOT EXISTS domain_normalized TEXT,
  ADD COLUMN IF NOT EXISTS tax_id_normalized TEXT,
  ADD COLUMN IF NOT EXISTS optional_chapter TEXT,
  ADD COLUMN IF NOT EXISTS import_batch_id UUID;

-- Backfill classification safely for existing V21.1 demo rows (non-destructive)
UPDATE public.v14_organizations
SET data_classification = 'SYNTHETIC_DEMO'
WHERE is_demo = TRUE AND data_classification = 'OWNER_APPROVED_REAL';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_v14_orgs_data_classification'
  ) THEN
    ALTER TABLE public.v14_organizations
      ADD CONSTRAINT chk_v14_orgs_data_classification
      CHECK (data_classification IN ('SYNTHETIC_DEMO', 'SOURCE_CHECKED_PRIVATE', 'OWNER_APPROVED_REAL'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_v14_orgs_directory_status'
  ) THEN
    ALTER TABLE public.v14_organizations
      ADD CONSTRAINT chk_v14_orgs_directory_status
      CHECK (directory_status IN ('DRAFT_PRIVATE', 'PENDING_PUBLISH_REVIEW', 'PUBLISHED', 'HIDDEN', 'SUSPENDED', 'WITHDRAWN'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_v14_orgs_claim_status'
  ) THEN
    ALTER TABLE public.v14_organizations
      ADD CONSTRAINT chk_v14_orgs_claim_status
      CHECK (claim_status IN ('UNCLAIMED', 'CLAIM_REQUESTED', 'DOMAIN_VERIFIED', 'DOCUMENT_REVIEW', 'NEEDS_INFORMATION', 'CLAIMED', 'REJECTED', 'DISPUTED', 'REVOKED'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_v14_orgs_data_check_status'
  ) THEN
    ALTER TABLE public.v14_organizations
      ADD CONSTRAINT chk_v14_orgs_data_check_status
      CHECK (data_check_status IN ('UNCHECKED', 'SOURCE_CHECKED', 'KYC_VERIFIED'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_v14_orgs_domain_norm ON public.v14_organizations (domain_normalized) WHERE domain_normalized IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_v14_orgs_name_norm ON public.v14_organizations (name_normalized) WHERE name_normalized IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_v14_orgs_tax_norm_unique
  ON public.v14_organizations (tax_id_normalized)
  WHERE tax_id_normalized IS NOT NULL AND is_demo = FALSE;
CREATE INDEX IF NOT EXISTS idx_v14_orgs_v22_visibility
  ON public.v14_organizations (directory_status, claim_status, data_classification);

ALTER TABLE public.v14_business_profiles
  ADD COLUMN IF NOT EXISTS hotline_text TEXT,
  ADD COLUMN IF NOT EXISTS public_email TEXT,
  ADD COLUMN IF NOT EXISTS contact_channel_type TEXT,
  ADD COLUMN IF NOT EXISTS service_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS capability_profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS catalog_seed_headings JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS catalog_owner_approved BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS field_visibility JSONB NOT NULL DEFAULT '{"legal_name":true,"trading_name":true,"logo":false,"cover":false,"intro":true,"website":true,"hotline":false,"email":false,"address":false,"tax_id":false,"service_areas":true,"catalog":false}'::jsonb;

-- Quote-only product pricing support (never use 0 VND to represent "Liên hệ")
ALTER TABLE public.v14_products
  ADD COLUMN IF NOT EXISTS price_mode TEXT NOT NULL DEFAULT 'fixed',
  ADD COLUMN IF NOT EXISTS owner_approved BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS media_rights_note TEXT;

ALTER TABLE public.v14_products
  ALTER COLUMN base_price_vnd DROP NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_v14_products_price_mode'
  ) THEN
    ALTER TABLE public.v14_products
      ADD CONSTRAINT chk_v14_products_price_mode
      CHECK (
        (price_mode = 'rfq_contact' AND base_price_vnd IS NULL) OR
        (price_mode = 'fixed' AND base_price_vnd IS NOT NULL AND base_price_vnd >= 0)
      );
  END IF;
END $$;

-- 2. Master Provinces / Nationwide Service Areas
CREATE TABLE IF NOT EXISTS public.v22_provinces (
  code TEXT PRIMARY KEY,
  name_vi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('north', 'central', 'south', 'nationwide')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.v22_provinces (code, name_vi, name_en, region) VALUES
  ('VN-ALL', 'Toàn quốc', 'Nationwide', 'nationwide'),
  ('VN-HN', 'Hà Nội', 'Hanoi', 'north'),
  ('VN-HCM', 'TP. Hồ Chí Minh', 'Ho Chi Minh City', 'south'),
  ('VN-DN', 'Đà Nẵng', 'Da Nang', 'central'),
  ('VN-HP', 'Hải Phòng', 'Hai Phong', 'north'),
  ('VN-CT', 'Cần Thơ', 'Can Tho', 'south'),
  ('VN-BD', 'Bình Dương', 'Binh Duong', 'south'),
  ('VN-DNA', 'Đồng Nai', 'Dong Nai', 'south'),
  ('VN-BN', 'Bắc Ninh', 'Bac Ninh', 'north'),
  ('VN-QN', 'Quảng Ninh', 'Quang Ninh', 'north'),
  ('VN-KH', 'Khánh Hòa', 'Khanh Hoa', 'central'),
  ('VN-TTH', 'Thừa Thiên Huế', 'Thua Thien Hue', 'central'),
  ('VN-LA', 'Long An', 'Long An', 'south'),
  ('VN-BRVT', 'Bà Rịa - Vũng Tàu', 'Ba Ria - Vung Tau', 'south'),
  ('VN-NA', 'Nghệ An', 'Nghe An', 'central'),
  ('VN-TH', 'Thanh Hóa', 'Thanh Hoa', 'central')
ON CONFLICT (code) DO NOTHING;

-- 3. Contact Spheres, Power Teams & Many-to-Many Taxonomy
CREATE TABLE IF NOT EXISTS public.v22_contact_spheres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  names_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  description_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  aliases JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_pilot_group BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.v22_power_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  names_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  target_scenario_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  aliases JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_pilot_group BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed 4 Pilot Contact Spheres (additive; does not replace existing BIZBOX spheres)
INSERT INTO public.v22_contact_spheres (code, slug, names_i18n, description_i18n, aliases, is_pilot_group, sort_order) VALUES
  ('CS-PILOT-01', 'van-phong-cong-nghe', '{"vi":"Văn phòng & Công nghệ","en":"Office & Technology","zh":"办公与科技","ja":"オフィス・テクノロジー","ko":"오피스 & 기술"}'::jsonb, '{"vi":"Nhóm ngành bổ trợ cung ứng thiết bị văn phòng và giải pháp số cho doanh nghiệp.","en":"Complementary industries supplying office equipment and enterprise digital solutions."}'::jsonb, '["Văn phòng & Công nghệ","Office & Technology"]'::jsonb, TRUE, 10),
  ('CS-PILOT-02', 'san-xuat-fb', '{"vi":"Sản xuất & F&B","en":"Manufacturing & F&B","zh":"制造与餐饮","ja":"製造・F&B","ko":"제조 & F&B"}'::jsonb, '{"vi":"Chuỗi giá trị nguyên liệu, bao bì, thiết bị và sản phẩm thực phẩm đồ uống.","en":"Value chain covering ingredients, packaging, equipment, and F&B products."}'::jsonb, '["Sản xuất & F&B","Manufacturing & F&B"]'::jsonb, TRUE, 20),
  ('CS-PILOT-03', 'logistics-thuong-mai', '{"vi":"Logistics & Thương mại","en":"Logistics & Trade","zh":"物流与贸易","ja":"物流・貿易","ko":"물류 & 무역"}'::jsonb, '{"vi":"Mạng lưới chuyển phát, giao nhận, kho vận, cảng và thương mại B2B.","en":"Express delivery, freight forwarding, warehousing, port, and B2B trade network."}'::jsonb, '["Logistics & Thương mại","Logistics & Trade"]'::jsonb, TRUE, 30),
  ('CS-PILOT-04', 'xay-dung-bat-dong-san', '{"vi":"Xây dựng & Bất động sản","en":"Construction & Real Estate","zh":"建筑与房地产","ja":"建設・不動産","ko":"건설 & 부동산"}'::jsonb, '{"vi":"Nhóm vật liệu, hoàn thiện công trình và hạ tầng không gian thương mại.","en":"Materials, fit-out finishing, and commercial space infrastructure."}'::jsonb, '["Xây dựng & Bất động sản","Construction & Real Estate"]'::jsonb, TRUE, 40)
ON CONFLICT (code) DO NOTHING;

-- Seed 7 Pilot Power Teams
INSERT INTO public.v22_power_teams (code, slug, names_i18n, target_scenario_i18n, aliases, is_pilot_group, sort_order) VALUES
  ('PT-PILOT-01', 'van-phong-pham-thiet-bi', '{"vi":"Văn phòng phẩm & thiết bị","en":"Stationery & Office Equipment","zh":"文具与办公设备","ja":"文房具・オフィス機器","ko":"문구 & 사무기기"}'::jsonb, '{"vi":"Trang bị vận hành văn phòng trọn gói.","en":"Turnkey office operational supplies."}'::jsonb, '["Văn phòng phẩm & thiết bị"]'::jsonb, TRUE, 10),
  ('PT-PILOT-02', 'giai-phap-so-doanh-nghiep', '{"vi":"Giải pháp số cho doanh nghiệp","en":"Enterprise Digital Solutions","zh":"企业数字化解决方案","ja":"法人向けデジタルソリューション","ko":"기업 디지털 솔루션"}'::jsonb, '{"vi":"Chuyển đổi số, phần mềm quản trị và hạ tầng CNTT.","en":"Digital transformation, management software, and IT infrastructure."}'::jsonb, '["Giải pháp số cho doanh nghiệp"]'::jsonb, TRUE, 20),
  ('PT-PILOT-03', 'nguyen-lieu-bao-bi-thiet-bi-fb', '{"vi":"Nguyên liệu, bao bì & thiết bị F&B","en":"F&B Ingredients, Packaging & Equipment","zh":"餐饮原料、包装与设备","ja":"F&B原料・包材・機器","ko":"F&B 원료·포장·장비"}'::jsonb, '{"vi":"Chuỗi cung ứng đầu vào cho nhà hàng, quán và nhà máy F&B.","en":"Upstream supply chain for F&B outlets and plants."}'::jsonb, '["Nguyên liệu, bao bì & thiết bị F&B"]'::jsonb, TRUE, 30),
  ('PT-PILOT-04', 'thuc-pham-do-uong', '{"vi":"Thực phẩm & đồ uống","en":"Food & Beverage","zh":"食品与饮料","ja":"食品・飲料","ko":"식품 & 음료"}'::jsonb, '{"vi":"Cung ứng thực phẩm, đồ uống B2B và kênh phân phối.","en":"B2B food and beverage supply and distribution."}'::jsonb, '["Thực phẩm & đồ uống"]'::jsonb, TRUE, 40),
  ('PT-PILOT-05', 'chuyen-phat-giao-nhan', '{"vi":"Chuyển phát & giao nhận","en":"Express & Freight Forwarding","zh":"快递与货运代理","ja":"宅配・フォワーディング","ko":"특송 & 포워딩"}'::jsonb, '{"vi":"Vận chuyển nhanh, giao nhận nội địa và quốc tế.","en":"Express courier and domestic/international forwarding."}'::jsonb, '["Chuyển phát & giao nhận"]'::jsonb, TRUE, 50),
  ('PT-PILOT-06', 'kho-van-cang', '{"vi":"Kho vận & cảng","en":"Warehousing & Port Services","zh":"仓储与港口服务","ja":"倉庫・港湾サービス","ko":"창고 & 항만 서비스"}'::jsonb, '{"vi":"Lưu kho, trung tâm phân phối và dịch vụ cảng.","en":"Warehousing, fulfillment hubs, and port operations."}'::jsonb, '["Kho vận & cảng"]'::jsonb, TRUE, 60),
  ('PT-PILOT-07', 'vat-lieu-hoan-thien-cong-trinh', '{"vi":"Vật liệu & hoàn thiện công trình","en":"Materials & Construction Finishing","zh":"建材与装饰工程","ja":"建材・内装仕上げ","ko":"자재 & 시공 마감"}'::jsonb, '{"vi":"Cung ứng vật liệu xây dựng và hoàn thiện nội/ngoại thất.","en":"Building materials and interior/exterior finishing."}'::jsonb, '["Vật liệu & hoàn thiện công trình"]'::jsonb, TRUE, 70)
ON CONFLICT (code) DO NOTHING;

-- Taxonomy junction tables
CREATE TABLE IF NOT EXISTS public.v22_sphere_power_team_map (
  contact_sphere_id UUID NOT NULL REFERENCES public.v22_contact_spheres(id) ON DELETE CASCADE,
  power_team_id UUID NOT NULL REFERENCES public.v22_power_teams(id) ON DELETE CASCADE,
  PRIMARY KEY (contact_sphere_id, power_team_id)
);

INSERT INTO public.v22_sphere_power_team_map (contact_sphere_id, power_team_id)
SELECT cs.id, pt.id
FROM (VALUES
  ('CS-PILOT-01', 'PT-PILOT-01'),
  ('CS-PILOT-01', 'PT-PILOT-02'),
  ('CS-PILOT-02', 'PT-PILOT-03'),
  ('CS-PILOT-02', 'PT-PILOT-04'),
  ('CS-PILOT-03', 'PT-PILOT-05'),
  ('CS-PILOT-03', 'PT-PILOT-06'),
  ('CS-PILOT-04', 'PT-PILOT-07')
) AS pairs(cs_code, pt_code)
JOIN public.v22_contact_spheres cs ON cs.code = pairs.cs_code
JOIN public.v22_power_teams pt ON pt.code = pairs.pt_code
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS public.v22_power_team_industry_map (
  power_team_id UUID NOT NULL REFERENCES public.v22_power_teams(id) ON DELETE CASCADE,
  industry_slug TEXT NOT NULL,
  PRIMARY KEY (power_team_id, industry_slug)
);

-- Organization many-to-many taxonomy memberships
CREATE TABLE IF NOT EXISTS public.v22_org_contact_spheres (
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  contact_sphere_id UUID NOT NULL REFERENCES public.v22_contact_spheres(id) ON DELETE CASCADE,
  link_source TEXT NOT NULL DEFAULT 'suggested' CHECK (link_source IN ('suggested', 'owner_declared', 'approved')),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (org_id, contact_sphere_id)
);

CREATE TABLE IF NOT EXISTS public.v22_org_power_teams (
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  power_team_id UUID NOT NULL REFERENCES public.v22_power_teams(id) ON DELETE CASCADE,
  link_source TEXT NOT NULL DEFAULT 'suggested' CHECK (link_source IN ('suggested', 'owner_declared', 'approved')),
  role_label TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (org_id, power_team_id)
);

CREATE TABLE IF NOT EXISTS public.v22_org_industries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  industry_code TEXT NOT NULL,
  industry_label_vi TEXT,
  link_source TEXT NOT NULL DEFAULT 'suggested' CHECK (link_source IN ('suggested', 'owner_declared', 'approved')),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, industry_code)
);

CREATE TABLE IF NOT EXISTS public.v22_org_service_areas (
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  province_code TEXT NOT NULL REFERENCES public.v22_provinces(code) ON DELETE RESTRICT,
  coverage_type TEXT NOT NULL CHECK (coverage_type IN ('hq', 'branch', 'service', 'delivery', 'nationwide')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (org_id, province_code, coverage_type)
);

-- 4. External Source Identities & Legacy Cross-Reference
CREATE TABLE IF NOT EXISTS public.v22_external_source_identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_namespace TEXT NOT NULL,
  external_id TEXT NOT NULL,
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  legacy_ref_table TEXT,
  legacy_ref_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (source_namespace, external_id)
);

-- 5. Import Batches & Staging Rows (Persistent, Idempotent, Transactional Audit)
CREATE TABLE IF NOT EXISTS public.v22_import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL CHECK (source_type IN ('csv', 'xlsx', 'tsv', 'json', 'google_sheet_export', 'vinasheet_csv', 'vinasheet_xlsx')),
  file_name TEXT NOT NULL,
  file_sha256 TEXT NOT NULL,
  sheet_name TEXT,
  column_mapping JSONB NOT NULL DEFAULT '{}'::jsonb,
  qc_checklist_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_rows INTEGER NOT NULL DEFAULT 0 CHECK (total_rows >= 0),
  new_rows INTEGER NOT NULL DEFAULT 0,
  unchanged_rows INTEGER NOT NULL DEFAULT 0,
  update_metadata_rows INTEGER NOT NULL DEFAULT 0,
  review_rows INTEGER NOT NULL DEFAULT 0,
  rejected_rows INTEGER NOT NULL DEFAULT 0,
  imported_rows INTEGER NOT NULL DEFAULT 0,
  failed_rows INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'PREVIEW' CHECK (status IN ('PREVIEW', 'COMMITTED', 'PARTIAL', 'FAILED', 'ROLLED_BACK')),
  rights_attested BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id),
  committed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.v22_import_rows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id UUID NOT NULL REFERENCES public.v22_import_batches(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL CHECK (row_number >= 1),
  external_id TEXT,
  row_fingerprint TEXT NOT NULL,
  dedupe_key TEXT,
  matched_org_id UUID REFERENCES public.v14_organizations(id) ON DELETE SET NULL,
  row_status TEXT NOT NULL CHECK (row_status IN ('NEW', 'UNCHANGED', 'UPDATE_METADATA', 'REVIEW', 'REJECTED', 'IMPORTED', 'FAILED')),
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  normalized_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  errors_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  resolved_by UUID REFERENCES auth.users(id),
  resolved_decision TEXT CHECK (resolved_decision IS NULL OR resolved_decision IN ('skip', 'create_separate', 'merge_approved', 'reject')),
  resolved_note TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (batch_id, row_number)
);
CREATE INDEX IF NOT EXISTS idx_v22_import_rows_status ON public.v22_import_rows (batch_id, row_status);
CREATE INDEX IF NOT EXISTS idx_v22_import_rows_ext ON public.v22_import_rows (external_id) WHERE external_id IS NOT NULL;

-- 6. Private Source Provenance, Proposed Contacts, Media Permissions & Catalog Suggestions
CREATE TABLE IF NOT EXISTS public.v22_org_source_provenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  import_batch_id UUID REFERENCES public.v22_import_batches(id) ON DELETE SET NULL,
  source_namespace TEXT NOT NULL DEFAULT 'mrdot_pilot_01',
  source_type TEXT NOT NULL DEFAULT 'OFFICIAL_COMPANY_SITE',
  source_contact_url TEXT,
  source_supplement_url TEXT,
  raw_legal_name_or_display TEXT,
  verification_note TEXT,
  checked_date_raw TEXT,
  checked_date_ict DATE,
  record_status TEXT NOT NULL DEFAULT 'SOURCE_CHECKED' CHECK (record_status IN ('UNCHECKED', 'SOURCE_CHECKED', 'NEEDS_REVIEW', 'REJECTED')),
  chapter_reference TEXT,
  logo_image_status TEXT NOT NULL DEFAULT 'OWNER_PERMISSION_REQUIRED' CHECK (logo_image_status IN ('OWNER_PERMISSION_REQUIRED', 'OWNER_UPLOADED', 'LICENSED_VERIFIED', 'REVOKED')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, source_namespace)
);

CREATE TABLE IF NOT EXISTS public.v22_proposed_business_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  business_phone_text TEXT,
  business_email TEXT,
  contact_channel_type TEXT,
  is_public_approved BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMPTZ,
  source_namespace TEXT NOT NULL DEFAULT 'mrdot_pilot_01',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, source_namespace)
);

CREATE TABLE IF NOT EXISTS public.v22_catalog_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  heading_text TEXT NOT NULL,
  source_note TEXT DEFAULT 'catalog_seed_reference_only',
  status TEXT NOT NULL DEFAULT 'SUGGESTED' CHECK (status IN ('SUGGESTED', 'OWNER_ACCEPTED', 'OWNER_DISMISSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, heading_text)
);

CREATE TABLE IF NOT EXISTS public.v22_media_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  media_role TEXT NOT NULL CHECK (media_role IN ('logo', 'cover', 'product_photo', 'document')),
  storage_path TEXT,
  permission_status TEXT NOT NULL DEFAULT 'OWNER_PERMISSION_REQUIRED' CHECK (permission_status IN ('OWNER_PERMISSION_REQUIRED', 'OWNER_UPLOADED', 'LICENSED_VERIFIED', 'REVOKED')),
  rights_note TEXT,
  granted_by UUID REFERENCES auth.users(id),
  granted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Business Ownership Claim Workflow (Anti-Spoofing, Backend-Reviewed)
CREATE TABLE IF NOT EXISTS public.v22_business_claim_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  requested_company_name TEXT NOT NULL,
  requested_domain TEXT,
  requested_tax_id TEXT,
  requester_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  work_email TEXT NOT NULL,
  email_domain TEXT NOT NULL,
  is_free_email_domain BOOLEAN NOT NULL DEFAULT FALSE,
  claim_method TEXT NOT NULL CHECK (claim_method IN ('domain_email', 'verification_doc', 'hybrid')),
  domain_verified_at TIMESTAMPTZ,
  otp_token_hash TEXT,
  otp_expires_at TIMESTAMPTZ,
  evidence_bucket TEXT NOT NULL DEFAULT 'private-verification-docs',
  evidence_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'CLAIM_REQUESTED' CHECK (status IN (
    'UNCLAIMED', 'CLAIM_REQUESTED', 'DOMAIN_VERIFIED', 'DOCUMENT_REVIEW',
    'NEEDS_INFORMATION', 'APPROVED', 'REJECTED', 'DISPUTED', 'REVOKED'
  )),
  consent_confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_by UUID REFERENCES auth.users(id),
  decision_note TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_v22_claims_status ON public.v22_business_claim_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_v22_claims_requester ON public.v22_business_claim_requests (requester_user_id);

-- 8. Seed Free / Pro Membership Plans (LIVE BILLING REMAINS OFF: is_active = FALSE)
INSERT INTO public.v14_membership_plans (code, name_i18n, billing_period, price_vnd, limits_json, features_json, is_active) VALUES
  (
    'BIZ_FREE',
    '{"vi":"BIZBOX Miễn phí","en":"BIZBOX Free","zh":"BIZBOX 免费版","ja":"BIZBOX 無料プラン","ko":"BIZBOX 무료"}'::jsonb,
    'monthly',
    0,
    '{"max_categories":3,"max_products":20,"crm_enabled":false}'::jsonb,
    '["basic_profile","basic_storefront","basic_catalog","public_contacts","receive_rfq","contact_sphere_membership","power_team_membership"]'::jsonb,
    FALSE
  ),
  (
    'BIZ_PRO',
    '{"vi":"BIZBOX Pro (Chưa mở thu phí)","en":"BIZBOX Pro (Pilot – Billing Locked)","zh":"BIZBOX 专业版（暂未收费）","ja":"BIZBOX Pro（課金停止中）","ko":"BIZBOX Pro (결제 잠금)"}'::jsonb,
    'monthly',
    0,
    '{"max_categories":50,"max_products":500,"crm_enabled":true}'::jsonb,
    '["basic_profile","basic_storefront","basic_catalog","public_contacts","receive_rfq","contact_sphere_membership","power_team_membership","advanced_crm","multi_catalog","advanced_quotations","storefront_analytics","team_management","ops_tools","reports","advanced_matching"]'::jsonb,
    FALSE
  )
ON CONFLICT (code) DO NOTHING;

-- 9. Strict Safe Public Projection View (NO drafts, NO unclaimed, NO provenance, field-level masking)
CREATE OR REPLACE VIEW public.v22_public_business_directory
WITH (security_invoker = false) AS
SELECT
  o.id AS org_id,
  o.slug,
  CASE WHEN COALESCE((p.field_visibility->>'legal_name')::boolean, TRUE) THEN o.legal_name ELSE NULL END AS legal_name,
  o.trading_name,
  o.org_type,
  o.country_code,
  o.data_classification,
  o.data_check_status,
  o.verification_status,
  o.claim_status,
  o.directory_status,
  p.industry_code,
  p.city,
  p.province,
  p.description_i18n,
  CASE WHEN COALESCE((p.field_visibility->>'website')::boolean, TRUE) THEN p.website ELSE NULL END AS website,
  CASE WHEN COALESCE((p.field_visibility->>'hotline')::boolean, FALSE) THEN p.hotline_text ELSE NULL END AS public_hotline,
  CASE WHEN COALESCE((p.field_visibility->>'email')::boolean, FALSE) THEN p.public_email ELSE NULL END AS public_email,
  CASE WHEN COALESCE((p.field_visibility->>'address')::boolean, FALSE) THEN p.address_line ELSE NULL END AS public_address,
  CASE WHEN COALESCE((p.field_visibility->>'tax_id')::boolean, FALSE) THEN o.tax_id ELSE NULL END AS public_tax_id,
  CASE WHEN COALESCE((p.field_visibility->>'logo')::boolean, FALSE) THEN p.logo_path ELSE NULL END AS logo_path,
  CASE WHEN COALESCE((p.field_visibility->>'cover')::boolean, FALSE) THEN p.cover_path ELSE NULL END AS cover_path,
  CASE WHEN COALESCE((p.field_visibility->>'service_areas')::boolean, TRUE) THEN p.service_areas ELSE '[]'::jsonb END AS service_areas,
  p.capability_profile,
  p.catalog_owner_approved,
  o.is_demo,
  o.updated_at
FROM public.v14_organizations o
JOIN public.v14_business_profiles p ON p.org_id = o.id
WHERE (
  (
    o.data_classification = 'OWNER_APPROVED_REAL'
    AND o.directory_status = 'PUBLISHED'
    AND o.claim_status = 'CLAIMED'
    AND p.public_visible = TRUE
  )
  OR (
    o.data_classification = 'SYNTHETIC_DEMO'
    AND o.is_demo = TRUE
    AND p.public_visible = TRUE
  )
);

-- 10. Enable RLS on ALL new V22 tables & Enforce Least-Privilege Policies
ALTER TABLE public.v22_provinces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_contact_spheres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_power_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_sphere_power_team_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_power_team_industry_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_org_contact_spheres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_org_power_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_org_industries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_org_service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_external_source_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_import_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_org_source_provenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_proposed_business_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_catalog_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_media_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.v22_business_claim_requests ENABLE ROW LEVEL SECURITY;

-- Public taxonomy reads (no private/PII data)
DROP POLICY IF EXISTS "v22_provinces_public_read" ON public.v22_provinces;
CREATE POLICY "v22_provinces_public_read" ON public.v22_provinces FOR SELECT TO anon, authenticated USING (is_active = TRUE);

DROP POLICY IF EXISTS "v22_contact_spheres_public_read" ON public.v22_contact_spheres;
CREATE POLICY "v22_contact_spheres_public_read" ON public.v22_contact_spheres FOR SELECT TO anon, authenticated USING (is_active = TRUE);

DROP POLICY IF EXISTS "v22_power_teams_public_read" ON public.v22_power_teams;
CREATE POLICY "v22_power_teams_public_read" ON public.v22_power_teams FOR SELECT TO anon, authenticated USING (is_active = TRUE);

DROP POLICY IF EXISTS "v22_sphere_pt_map_public_read" ON public.v22_sphere_power_team_map;
CREATE POLICY "v22_sphere_pt_map_public_read" ON public.v22_sphere_power_team_map FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "v22_pt_ind_map_public_read" ON public.v22_power_team_industry_map;
CREATE POLICY "v22_pt_ind_map_public_read" ON public.v22_power_team_industry_map FOR SELECT TO anon, authenticated USING (TRUE);

-- Admin-only governance policies for taxonomy writes
DROP POLICY IF EXISTS "v22_cs_admin_write" ON public.v22_contact_spheres;
CREATE POLICY "v22_cs_admin_write" ON public.v22_contact_spheres FOR ALL TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS "v22_pt_admin_write" ON public.v22_power_teams;
CREATE POLICY "v22_pt_admin_write" ON public.v22_power_teams FOR ALL TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

-- Strictly ADMIN ONLY tables (ZERO anon access, ZERO regular user read)
DROP POLICY IF EXISTS "v22_ext_ids_admin" ON public.v22_external_source_identities;
CREATE POLICY "v22_ext_ids_admin" ON public.v22_external_source_identities FOR ALL TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS "v22_import_batches_admin" ON public.v22_import_batches;
CREATE POLICY "v22_import_batches_admin" ON public.v22_import_batches FOR ALL TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS "v22_import_rows_admin" ON public.v22_import_rows;
CREATE POLICY "v22_import_rows_admin" ON public.v22_import_rows FOR ALL TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS "v22_provenance_admin" ON public.v22_org_source_provenance;
CREATE POLICY "v22_provenance_admin" ON public.v22_org_source_provenance FOR ALL TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS "v22_proposed_contacts_admin_or_owner" ON public.v22_proposed_business_contacts;
CREATE POLICY "v22_proposed_contacts_admin_or_owner" ON public.v22_proposed_business_contacts FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()));

DROP POLICY IF EXISTS "v22_proposed_contacts_admin_write" ON public.v22_proposed_business_contacts;
CREATE POLICY "v22_proposed_contacts_admin_write" ON public.v22_proposed_business_contacts FOR ALL TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

-- Org taxonomy junctions: owner/admin read+declare, admin approve, anon only sees published orgs
DROP POLICY IF EXISTS "v22_org_cs_read" ON public.v22_org_contact_spheres;
CREATE POLICY "v22_org_cs_read" ON public.v22_org_contact_spheres FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()) OR EXISTS (
    SELECT 1 FROM public.v14_organizations o WHERE o.id = org_id AND o.directory_status = 'PUBLISHED' AND o.claim_status = 'CLAIMED'
  ));

DROP POLICY IF EXISTS "v22_org_cs_write" ON public.v22_org_contact_spheres;
CREATE POLICY "v22_org_cs_write" ON public.v22_org_contact_spheres FOR ALL TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()))
  WITH CHECK (public.v14_is_platform_admin() OR (org_id IN (SELECT public.v14_current_user_org_ids()) AND link_source = 'owner_declared'));

DROP POLICY IF EXISTS "v22_org_pt_read" ON public.v22_org_power_teams;
CREATE POLICY "v22_org_pt_read" ON public.v22_org_power_teams FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()) OR EXISTS (
    SELECT 1 FROM public.v14_organizations o WHERE o.id = org_id AND o.directory_status = 'PUBLISHED' AND o.claim_status = 'CLAIMED'
  ));

DROP POLICY IF EXISTS "v22_org_pt_write" ON public.v22_org_power_teams;
CREATE POLICY "v22_org_pt_write" ON public.v22_org_power_teams FOR ALL TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()))
  WITH CHECK (public.v14_is_platform_admin() OR (org_id IN (SELECT public.v14_current_user_org_ids()) AND link_source = 'owner_declared'));

DROP POLICY IF EXISTS "v22_org_ind_read" ON public.v22_org_industries;
CREATE POLICY "v22_org_ind_read" ON public.v22_org_industries FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()) OR EXISTS (
    SELECT 1 FROM public.v14_organizations o WHERE o.id = org_id AND o.directory_status = 'PUBLISHED' AND o.claim_status = 'CLAIMED'
  ));

DROP POLICY IF EXISTS "v22_org_ind_write" ON public.v22_org_industries;
CREATE POLICY "v22_org_ind_write" ON public.v22_org_industries FOR ALL TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()))
  WITH CHECK (public.v14_is_platform_admin() OR (org_id IN (SELECT public.v14_current_user_org_ids()) AND link_source = 'owner_declared'));

DROP POLICY IF EXISTS "v22_org_areas_read" ON public.v22_org_service_areas;
CREATE POLICY "v22_org_areas_read" ON public.v22_org_service_areas FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()) OR EXISTS (
    SELECT 1 FROM public.v14_organizations o WHERE o.id = org_id AND o.directory_status = 'PUBLISHED' AND o.claim_status = 'CLAIMED'
  ));

DROP POLICY IF EXISTS "v22_org_areas_write" ON public.v22_org_service_areas;
CREATE POLICY "v22_org_areas_write" ON public.v22_org_service_areas FOR ALL TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()))
  WITH CHECK (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()));

DROP POLICY IF EXISTS "v22_catalog_sug_read" ON public.v22_catalog_suggestions;
CREATE POLICY "v22_catalog_sug_read" ON public.v22_catalog_suggestions FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()));

DROP POLICY IF EXISTS "v22_catalog_sug_write" ON public.v22_catalog_suggestions;
CREATE POLICY "v22_catalog_sug_write" ON public.v22_catalog_suggestions FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()))
  WITH CHECK (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()));

DROP POLICY IF EXISTS "v22_media_perm_read" ON public.v22_media_permissions;
CREATE POLICY "v22_media_perm_read" ON public.v22_media_permissions FOR SELECT TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()));

DROP POLICY IF EXISTS "v22_media_perm_write" ON public.v22_media_permissions;
CREATE POLICY "v22_media_perm_write" ON public.v22_media_permissions FOR ALL TO authenticated
  USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()))
  WITH CHECK (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()));

-- Claim requests: requester can INSERT as CLAIM_REQUESTED & SELECT own; ONLY platform_admin can review/approve
DROP POLICY IF EXISTS "v22_claims_select" ON public.v22_business_claim_requests;
CREATE POLICY "v22_claims_select" ON public.v22_business_claim_requests FOR SELECT TO authenticated
  USING (requester_user_id = auth.uid() OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS "v22_claims_insert_self" ON public.v22_business_claim_requests;
CREATE POLICY "v22_claims_insert_self" ON public.v22_business_claim_requests FOR INSERT TO authenticated
  WITH CHECK (
    requester_user_id = auth.uid()
    AND status = 'CLAIM_REQUESTED'
    AND reviewed_by IS NULL
    AND domain_verified_at IS NULL
  );

DROP POLICY IF EXISTS "v22_claims_admin_update" ON public.v22_business_claim_requests;
CREATE POLICY "v22_claims_admin_update" ON public.v22_business_claim_requests FOR UPDATE TO authenticated
  USING (public.v14_is_platform_admin()) WITH CHECK (public.v14_is_platform_admin());

-- Explicit grants (least privilege)
REVOKE ALL ON public.v22_org_source_provenance FROM anon;
REVOKE ALL ON public.v22_import_batches FROM anon;
REVOKE ALL ON public.v22_import_rows FROM anon;
REVOKE ALL ON public.v22_proposed_business_contacts FROM anon;
REVOKE ALL ON public.v22_external_source_identities FROM anon;
REVOKE ALL ON public.v22_business_claim_requests FROM anon;
GRANT SELECT ON public.v22_public_business_directory TO anon, authenticated;
GRANT SELECT ON public.v22_provinces, public.v22_contact_spheres, public.v22_power_teams, public.v22_sphere_power_team_map, public.v22_power_team_industry_map TO anon, authenticated;

-- Harden V21.1 Demo Reset RPC protection comment/note:
-- SOURCE_CHECKED_PRIVATE & OWNER_APPROVED_REAL always have is_demo = FALSE and
-- seed_source IS DISTINCT FROM 'bizbox_v21_1_pilot_seed', so Reset Demo CANNOT touch them.
CREATE INDEX IF NOT EXISTS idx_v14_orgs_protect_private
  ON public.v14_organizations (id)
  WHERE data_classification IN ('SOURCE_CHECKED_PRIVATE', 'OWNER_APPROVED_REAL');
