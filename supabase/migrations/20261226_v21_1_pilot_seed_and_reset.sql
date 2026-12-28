-- =============================================================================
-- BIZBOX V21.1 — LIVE PILOT PRODUCTION: IDEMPOTENT SAMPLE SEED & RESET DEMO
-- File: supabase/migrations/20261226_v21_1_pilot_seed_and_reset.sql
--
-- SAFETY GUARANTEES:
--   1. 100% additive & idempotent (safe to run multiple times).
--   2. Every pilot sample row is tagged is_demo = TRUE and
--      seed_source = 'bizbox_v21_1_pilot_seed'.
--   3. ZERO fake auth.users or admin memberships inserted.
--   4. ZERO real payment / ledger / settlement rows inserted.
--   5. Real user/business records (is_demo = FALSE) and master data
--      (v14_roles, v14_categories) are NEVER touched by Reset Demo.
--   6. Reset Demo RPCs require platform_admin + explicit confirmation code
--      + backup manifest + one-time execution lock.
-- =============================================================================

-- 1. Add is_demo & seed_source tracking columns (additive, non-destructive)
ALTER TABLE public.v14_organizations
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seed_source TEXT;

ALTER TABLE public.v14_business_profiles
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seed_source TEXT;

ALTER TABLE public.v14_suppliers
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seed_source TEXT;

ALTER TABLE public.v14_products
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seed_source TEXT;

ALTER TABLE public.v14_service_listings
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seed_source TEXT;

ALTER TABLE public.v14_office_listings
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS seed_source TEXT;

-- Optional partial indexes for fast pilot-vs-real filtering & Reset Demo
CREATE INDEX IF NOT EXISTS idx_v14_orgs_demo ON public.v14_organizations (is_demo) WHERE is_demo = TRUE;
CREATE INDEX IF NOT EXISTS idx_v14_products_demo ON public.v14_products (is_demo) WHERE is_demo = TRUE;
CREATE INDEX IF NOT EXISTS idx_v14_services_demo ON public.v14_service_listings (is_demo) WHERE is_demo = TRUE;
CREATE INDEX IF NOT EXISTS idx_v14_offices_demo ON public.v14_office_listings (is_demo) WHERE is_demo = TRUE;

-- 2. Audit ledger for idempotent seed runs & one-time TIM Launch Reset Demo
CREATE TABLE IF NOT EXISTS public.v21_pilot_seed_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_type TEXT NOT NULL CHECK (run_type IN ('seed', 'reset_preview', 'reset_executed')),
  seed_source TEXT NOT NULL DEFAULT 'bizbox_v21_1_pilot_seed',
  executed_by UUID REFERENCES auth.users(id),
  counts_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  backup_manifest JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.v21_pilot_seed_runs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "v21_pilot_seed_runs_admin_read" ON public.v21_pilot_seed_runs;
CREATE POLICY "v21_pilot_seed_runs_admin_read"
  ON public.v21_pilot_seed_runs
  FOR SELECT
  TO authenticated
  USING (public.v14_is_platform_admin());

DROP POLICY IF EXISTS "v21_pilot_seed_runs_admin_insert" ON public.v21_pilot_seed_runs;
CREATE POLICY "v21_pilot_seed_runs_admin_insert"
  ON public.v21_pilot_seed_runs
  FOR INSERT
  TO authenticated
  WITH CHECK (public.v14_is_platform_admin());

-- 3. Idempotent core categories (master data — preserved by Reset Demo)
INSERT INTO public.v14_categories (slug, names_i18n, sort_order, is_active) VALUES
  ('office-furniture', '{"vi":"Nội thất văn phòng","en":"Office Furniture","zh":"办公家具","ja":"オフィス家具","ko":"사무용 가구"}'::jsonb, 10, TRUE),
  ('it-electronics', '{"vi":"Thiết bị CNTT & điện tử","en":"IT & Electronics","zh":"IT与电子设备","ja":"IT・電子機器","ko":"IT·전자기기"}'::jsonb, 20, TRUE),
  ('printing-stationery', '{"vi":"In ấn & văn phòng phẩm","en":"Printing & Stationery","zh":"印刷与文具","ja":"印刷・文房具","ko":"인쇄·사무용품"}'::jsonb, 30, TRUE),
  ('business-services', '{"vi":"Dịch vụ doanh nghiệp","en":"Business Services","zh":"企业服务","ja":"法人サービス","ko":"기업 서비스"}'::jsonb, 40, TRUE),
  ('workspace-logistics', '{"vi":"Văn phòng & kho vận","en":"Workspace & Logistics","zh":"办公与仓储","ja":"オフィス・倉庫","ko":"오피스·물류"}'::jsonb, 50, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 4. Idempotent Pilot Sample Organizations (ZERO admin accounts, ZERO fake payments)
INSERT INTO public.v14_organizations (
  slug, legal_name, trading_name, country_code, org_type, verification_status, default_currency, is_demo, seed_source
) VALUES
  ('ergoviet-official-pilot', 'Công ty TNHH ErgoViet Pro (Mẫu)', 'ErgoViet Official', 'VN', 'manufacturer', 'unverified', 'VND', TRUE, 'bizbox_v21_1_pilot_seed'),
  ('anphat-factory-pilot', 'Nhà máy Nội thất An Phát (Mẫu)', 'An Phát Factory', 'VN', 'manufacturer', 'unverified', 'VND', TRUE, 'bizbox_v21_1_pilot_seed'),
  ('saigon-tech-dist-pilot', 'Công ty Phân phối Saigon Tech (Mẫu)', 'Saigon Tech Hub', 'VN', 'distributor', 'unverified', 'VND', TRUE, 'bizbox_v21_1_pilot_seed'),
  ('roar-coffee-roastery-pilot', 'ROAR Coffee Roastery (Chờ xác minh)', 'ROAR Coffee', 'VN', 'business', 'pending_review', 'VND', TRUE, 'bizbox_v21_1_pilot_seed'),
  ('bizbox-space-partner-pilot', 'Tổ hợp Văn phòng Sài Gòn Hub (Mẫu)', 'Saigon Hub Spaces', 'VN', 'property_owner', 'unverified', 'VND', TRUE, 'bizbox_v21_1_pilot_seed')
ON CONFLICT (slug) DO NOTHING;

-- Business Profiles for Pilot Orgs
INSERT INTO public.v14_business_profiles (
  org_id, industry_code, city, province, description_i18n, public_visible, is_demo, seed_source
)
SELECT
  o.id,
  CASE o.slug
    WHEN 'ergoviet-official-pilot' THEN 'furniture'
    WHEN 'anphat-factory-pilot' THEN 'furniture'
    WHEN 'saigon-tech-dist-pilot' THEN 'it_electronics'
    WHEN 'roar-coffee-roastery-pilot' THEN 'fnb_roastery'
    ELSE 'commercial_real_estate'
  END,
  'TP. Hồ Chí Minh',
  'TP. Hồ Chí Minh',
  jsonb_build_object(
    'vi', 'Hồ sơ doanh nghiệp mẫu phục vụ trải nghiệm Live Pilot V21.1 (không phát sinh thanh toán thật).',
    'en', 'Sample organization record for V21.1 Live Pilot experience (no live payments).'
  ),
  TRUE,
  TRUE,
  'bizbox_v21_1_pilot_seed'
FROM public.v14_organizations o
WHERE o.seed_source = 'bizbox_v21_1_pilot_seed'
ON CONFLICT (org_id) DO NOTHING;

-- Suppliers for Pilot Orgs
INSERT INTO public.v14_suppliers (org_id, supplier_type, min_order_value_vnd, lead_time_days, export_ready, is_demo, seed_source)
SELECT
  o.id,
  CASE o.org_type
    WHEN 'manufacturer' THEN 'manufacturer'
    WHEN 'distributor' THEN 'distributor'
    ELSE 'brand_owner'
  END,
  5000000,
  5,
  (o.org_type = 'manufacturer'),
  TRUE,
  'bizbox_v21_1_pilot_seed'
FROM public.v14_organizations o
WHERE o.seed_source = 'bizbox_v21_1_pilot_seed'
  AND o.org_type IN ('manufacturer', 'distributor', 'business')
ON CONFLICT (org_id) DO NOTHING;

-- Idempotent Pilot Sample Products
INSERT INTO public.v14_products (
  org_id, supplier_id, category_id, sku, slug, channel, title_i18n, description_i18n,
  base_price_vnd, vat_rate_pct, moq, moderation_status, is_demo, seed_source
)
SELECT
  o.id,
  s.id,
  c.id,
  v.sku,
  v.slug,
  v.channel,
  v.title_i18n,
  v.desc_i18n,
  v.price_vnd,
  8.00,
  v.moq,
  'approved',
  TRUE,
  'bizbox_v21_1_pilot_seed'
FROM (VALUES
  (
    'ergoviet-official-pilot', 'office-furniture', 'DEMO-CHAIR-E9', 'demo-ghe-cong-thai-hoc-e9-pro', 'mall',
    '{"vi":"Ghế công thái học ErgoViet E9 Pro (Mẫu)","en":"ErgoViet E9 Pro Ergonomic Chair (Sample)","zh":"ErgoViet E9 Pro 人体工学椅（示例）","ja":"ErgoViet E9 Pro 人間工学チェア（サンプル）","ko":"ErgoViet E9 Pro 인체공학 의자 (샘플)"}'::jsonb,
    '{"vi":"Sản phẩm mẫu đánh dấu is_demo phục vụ kiểm thử giỏ hàng và báo giá.","en":"Sample catalog item marked is_demo for cart and RFQ testing."}'::jsonb,
    4850000::BIGINT, 1
  ),
  (
    'anphat-factory-pilot', 'office-furniture', 'DEMO-DESK-160', 'demo-ban-lam-viec-nang-ha-an-phat', 'factory',
    '{"vi":"Bàn nâng hạ thông minh 160x75cm (Mẫu)","en":"Smart Standing Desk 160x75cm (Sample)","zh":"智能升降办公桌 160x75cm（示例）","ja":"電動昇降デスク 160x75cm（サンプル）","ko":"스마트 모션 데스크 160x75cm (샘플)"}'::jsonb,
    '{"vi":"Hàng sản xuất trực tiếp mẫu để thử luồng mua sỉ nhà máy.","en":"Sample factory-direct desk for B2B wholesale workflow testing."}'::jsonb,
    5900000::BIGINT, 5
  ),
  (
    'saigon-tech-dist-pilot', 'it-electronics', 'DEMO-MON-27Q', 'demo-man-hinh-van-phong-27-qhd', 'trading',
    '{"vi":"Màn hình văn phòng 27 inch QHD (Mẫu)","en":"27-inch QHD Office Monitor (Sample)","zh":"27英寸 QHD 办公显示器（示例）","ja":"27インチ QHD オフィスモニター（サンプル）","ko":"27인치 QHD 사무용 모니터 (샘플)"}'::jsonb,
    '{"vi":"Thiết bị CNTT mẫu phục vụ kiểm thử RFQ doanh nghiệp.","en":"Sample IT hardware listing for enterprise RFQ testing."}'::jsonb,
    4200000::BIGINT, 2
  ),
  (
    'roar-coffee-roastery-pilot', 'printing-stationery', 'DEMO-COFFEE-1KG', 'demo-ca-phe-rang-xay-roar-1kg', 'mall',
    '{"vi":"Cà phê rang mộc văn phòng ROAR 1kg (Mẫu)","en":"ROAR Office Roasted Coffee 1kg (Sample)","zh":"ROAR 办公室现烘咖啡豆 1kg（示例）","ja":"ROAR オフィス焙煎コーヒー 1kg（サンプル）","ko":"ROAR 오피스 로스팅 원두 1kg (샘플)"}'::jsonb,
    '{"vi":"Hồ sơ thí điểm chờ xác minh (không dùng để thanh toán thật).","en":"Pending-verification pilot listing (not enabled for live payments)."}'::jsonb,
    360000::BIGINT, 5
  )
) AS v(org_slug, cat_slug, sku, slug, channel, title_i18n, desc_i18n, price_vnd, moq)
JOIN public.v14_organizations o ON o.slug = v.org_slug
LEFT JOIN public.v14_suppliers s ON s.org_id = o.id
LEFT JOIN public.v14_categories c ON c.slug = v.cat_slug
ON CONFLICT (slug) DO NOTHING;

-- Idempotent Pilot Sample Services
INSERT INTO public.v14_service_listings (
  org_id, category_id, slug, title_i18n, pricing_model, base_price_vnd, service_areas, moderation_status, is_demo, seed_source
)
SELECT
  o.id,
  c.id,
  v.slug,
  v.title_i18n,
  v.pricing_model,
  v.price_vnd,
  '["TP. Hồ Chí Minh","Hà Nội"]'::jsonb,
  'approved',
  TRUE,
  'bizbox_v21_1_pilot_seed'
FROM (VALUES
  (
    'saigon-tech-dist-pilot', 'business-services', 'demo-bao-tri-it-van-phong-thang',
    '{"vi":"Bảo trì hệ thống IT văn phòng định kỳ (Mẫu)","en":"Monthly Office IT Maintenance (Sample)","zh":"办公室IT月度维保服务（示例）","ja":"オフィスIT月次保守（サンプル）","ko":"오피스 IT 월간 유지보수 (샘플)"}'::jsonb,
    'monthly', 3500000::BIGINT
  ),
  (
    'anphat-factory-pilot', 'business-services', 'demo-thiet-ke-thi-cong-noi-that',
    '{"vi":"Thiết kế & thi công nội thất trọn gói (Mẫu)","en":"Turnkey Office Interior Fit-out (Sample)","zh":"办公室全案装修设计（示例）","ja":"オフィス内装設計施工（サンプル）","ko":"오피스 인테리어 턴키 시공 (샘플)"}'::jsonb,
    'per_sqm', 4500000::BIGINT
  )
) AS v(org_slug, cat_slug, slug, title_i18n, pricing_model, price_vnd)
JOIN public.v14_organizations o ON o.slug = v.org_slug
LEFT JOIN public.v14_categories c ON c.slug = v.cat_slug
ON CONFLICT (slug) DO NOTHING;

-- Idempotent Pilot Sample Office Listings
INSERT INTO public.v14_office_listings (
  org_id, slug, space_type, title_i18n, city, district, area_sqm, monthly_rent_vnd,
  deposit_months, service_charge_vnd, status, is_demo, seed_source
)
SELECT
  o.id,
  v.slug,
  v.space_type,
  v.title_i18n,
  v.city,
  v.district,
  v.area_sqm,
  v.monthly_rent_vnd,
  2.0,
  v.service_charge_vnd,
  'available',
  TRUE,
  'bizbox_v21_1_pilot_seed'
FROM (VALUES
  (
    'bizbox-space-partner-pilot', 'demo-van-phong-quan-1-120m2', 'private_office',
    '{"vi":"Văn phòng trọn gói Quận 1 – 120m² (Mẫu)","en":"District 1 Private Office – 120sqm (Sample)","zh":"第一郡独立办公室 120㎡（示例）","ja":"1区 プライベートオフィス 120㎡（サンプル）","ko":"1군 전용 오피스 120㎡ (샘플)"}'::jsonb,
    'TP. Hồ Chí Minh', 'Quận 1', 120.00::NUMERIC, 68000000::BIGINT, 4500000::BIGINT
  ),
  (
    'bizbox-space-partner-pilot', 'demo-phong-hop-thu-thiem-16-cho', 'meeting_room',
    '{"vi":"Phòng họp tiêu chuẩn 16 chỗ – Thủ Thiêm (Mẫu)","en":"16-Seat Meeting Room – Thu Thiem (Sample)","zh":"守添16人标准会议室（示例）","ja":"トゥーティエム16名会議室（サンプル）","ko":"투티엠 16인 회의실 (샘플)"}'::jsonb,
    'TP. Hồ Chí Minh', 'TP. Thủ Đức', 48.00::NUMERIC, 12000000::BIGINT, 0::BIGINT
  )
) AS v(org_slug, slug, space_type, title_i18n, city, district, area_sqm, monthly_rent_vnd, service_charge_vnd)
JOIN public.v14_organizations o ON o.slug = v.org_slug
ON CONFLICT (slug) DO NOTHING;

-- 5. Safe Preview & One-Time Execute Reset Demo RPCs (Admin Only)
CREATE OR REPLACE FUNCTION public.bizbox_preview_demo_reset()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_result JSONB;
  v_already_reset BOOLEAN;
BEGIN
  IF NOT public.v14_is_platform_admin() THEN
    RAISE EXCEPTION 'PLATFORM_ADMIN_REQUIRED';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.v21_pilot_seed_runs WHERE run_type = 'reset_executed'
  ) INTO v_already_reset;

  SELECT jsonb_build_object(
    'alreadyReset', v_already_reset,
    'demoCounts', jsonb_build_object(
      'organizations', (SELECT count(*) FROM public.v14_organizations WHERE is_demo = TRUE),
      'businessProfiles', (SELECT count(*) FROM public.v14_business_profiles WHERE is_demo = TRUE),
      'suppliers', (SELECT count(*) FROM public.v14_suppliers WHERE is_demo = TRUE),
      'products', (SELECT count(*) FROM public.v14_products WHERE is_demo = TRUE),
      'services', (SELECT count(*) FROM public.v14_service_listings WHERE is_demo = TRUE),
      'offices', (SELECT count(*) FROM public.v14_office_listings WHERE is_demo = TRUE)
    ),
    'protectedRealCounts', jsonb_build_object(
      'organizations', (SELECT count(*) FROM public.v14_organizations WHERE is_demo = FALSE),
      'products', (SELECT count(*) FROM public.v14_products WHERE is_demo = FALSE),
      'services', (SELECT count(*) FROM public.v14_service_listings WHERE is_demo = FALSE),
      'offices', (SELECT count(*) FROM public.v14_office_listings WHERE is_demo = FALSE),
      'orders', (SELECT count(*) FROM public.v14_orders),
      'payments', (SELECT count(*) FROM public.v14_payments),
      'categories', (SELECT count(*) FROM public.v14_categories),
      'roles', (SELECT count(*) FROM public.v14_roles)
    ),
    'masterDataPreserved', TRUE,
    'realOrdersPreserved', TRUE,
    'livePaymentsProtected', TRUE
  ) INTO v_result;

  INSERT INTO public.v21_pilot_seed_runs (run_type, executed_by, counts_json, notes)
  VALUES ('reset_preview', auth.uid(), v_result, 'Previewed demo reset scope');

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.bizbox_execute_demo_reset(
  p_confirmation_code TEXT,
  p_backup_manifest JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_already_reset BOOLEAN;
  v_del_products INT := 0;
  v_del_services INT := 0;
  v_del_offices INT := 0;
  v_del_suppliers INT := 0;
  v_del_profiles INT := 0;
  v_del_orgs INT := 0;
  v_summary JSONB;
BEGIN
  IF NOT public.v14_is_platform_admin() THEN
    RAISE EXCEPTION 'PLATFORM_ADMIN_REQUIRED';
  END IF;

  IF p_confirmation_code IS DISTINCT FROM 'RESET_DEMO_ONCE_TIM_LAUNCH' THEN
    RAISE EXCEPTION 'INVALID_CONFIRMATION_CODE';
  END IF;

  IF p_backup_manifest IS NULL THEN
    RAISE EXCEPTION 'BACKUP_MANIFEST_REQUIRED';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.v21_pilot_seed_runs WHERE run_type = 'reset_executed'
  ) INTO v_already_reset;

  IF v_already_reset THEN
    RAISE EXCEPTION 'DEMO_RESET_ALREADY_EXECUTED';
  END IF;

  DELETE FROM public.v14_products WHERE is_demo = TRUE AND seed_source LIKE 'bizbox_v21%';
  GET DIAGNOSTICS v_del_products = ROW_COUNT;

  DELETE FROM public.v14_service_listings WHERE is_demo = TRUE AND seed_source LIKE 'bizbox_v21%';
  GET DIAGNOSTICS v_del_services = ROW_COUNT;

  DELETE FROM public.v14_office_listings WHERE is_demo = TRUE AND seed_source LIKE 'bizbox_v21%';
  GET DIAGNOSTICS v_del_offices = ROW_COUNT;

  DELETE FROM public.v14_suppliers WHERE is_demo = TRUE AND seed_source LIKE 'bizbox_v21%';
  GET DIAGNOSTICS v_del_suppliers = ROW_COUNT;

  DELETE FROM public.v14_business_profiles WHERE is_demo = TRUE AND seed_source LIKE 'bizbox_v21%';
  GET DIAGNOSTICS v_del_profiles = ROW_COUNT;

  DELETE FROM public.v14_organizations WHERE is_demo = TRUE AND seed_source LIKE 'bizbox_v21%';
  GET DIAGNOSTICS v_del_orgs = ROW_COUNT;

  v_summary := jsonb_build_object(
    'ok', TRUE,
    'deleted', jsonb_build_object(
      'products', v_del_products,
      'services', v_del_services,
      'offices', v_del_offices,
      'suppliers', v_del_suppliers,
      'businessProfiles', v_del_profiles,
      'organizations', v_del_orgs
    ),
    'masterDataPreserved', TRUE,
    'realDataPreserved', TRUE
  );

  INSERT INTO public.v21_pilot_seed_runs (run_type, executed_by, counts_json, backup_manifest, notes)
  VALUES ('reset_executed', auth.uid(), v_summary, p_backup_manifest, 'One-time TIM launch Reset Demo completed');

  RETURN v_summary;
END;
$$;

REVOKE ALL ON FUNCTION public.bizbox_preview_demo_reset() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bizbox_preview_demo_reset() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.bizbox_execute_demo_reset(TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bizbox_execute_demo_reset(TEXT, JSONB) TO authenticated, service_role;

-- Record initial seed run idempotently
INSERT INTO public.v21_pilot_seed_runs (run_type, seed_source, counts_json, notes)
SELECT
  'seed',
  'bizbox_v21_1_pilot_seed',
  jsonb_build_object(
    'organizations', (SELECT count(*) FROM public.v14_organizations WHERE seed_source = 'bizbox_v21_1_pilot_seed'),
    'products', (SELECT count(*) FROM public.v14_products WHERE seed_source = 'bizbox_v21_1_pilot_seed'),
    'services', (SELECT count(*) FROM public.v14_service_listings WHERE seed_source = 'bizbox_v21_1_pilot_seed'),
    'offices', (SELECT count(*) FROM public.v14_office_listings WHERE seed_source = 'bizbox_v21_1_pilot_seed')
  ),
  'Idempotent BIZBOX V21.1 Live Pilot seed applied'
WHERE NOT EXISTS (
  SELECT 1 FROM public.v21_pilot_seed_runs WHERE run_type = 'seed' AND seed_source = 'bizbox_v21_1_pilot_seed'
);
