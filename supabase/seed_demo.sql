-- =============================================================================
-- BIZBOX 360 V14.0 — Isolated Demonstration Seed Script
-- File: supabase/seed_demo.sql
--
-- SAFETY GUARD:
-- This script MUST NEVER run against a production customer database.
-- To run in an isolated staging/demo database, explicitly execute:
--   SET app.bizbox_seed_env = 'DEMO_MODE';
--   \i supabase/seed_demo.sql
-- =============================================================================

DO $$
BEGIN
  IF COALESCE(current_setting('app.bizbox_seed_env', true), '') <> 'DEMO_MODE' THEN
    RAISE EXCEPTION 'Refusing to insert demo seed records without SET app.bizbox_seed_env = ''DEMO_MODE''.';
  END IF;
END;
$$;

INSERT INTO public.v14_membership_plans (code, name_i18n, billing_period, price_vnd, limits_json, features_json, is_active) VALUES
  ('free', '{"vi":"Miễn phí","en":"Free","zh":"免费版","ja":"無料","ko":"무료"}'::jsonb, 'monthly', 0, '{"products":10,"rfqs":5,"members":2}'::jsonb, '["directory_basic"]'::jsonb, TRUE),
  ('business', '{"vi":"Doanh nghiệp","en":"Business","zh":"企业版","ja":"ビジネス","ko":"비즈니스"}'::jsonb, 'monthly', 0, '{"products":100,"rfqs":30,"members":10}'::jsonb, '["directory_enhanced","analytics_basic"]'::jsonb, FALSE),
  ('professional', '{"vi":"Chuyên nghiệp","en":"Professional","zh":"专业版","ja":"プロフェッショナル","ko":"프로페셔널"}'::jsonb, 'monthly', 0, '{"products":1000,"rfqs":200,"members":50}'::jsonb, '["directory_featured","analytics_pro","api_access"]'::jsonb, FALSE),
  ('enterprise', '{"vi":"Tập đoàn","en":"Enterprise","zh":"集团版","ja":"エンタープライズ","ko":"엔터프라이즈"}'::jsonb, 'custom', 0, '{"products":-1,"rfqs":-1,"members":-1}'::jsonb, '["dedicated_sla","custom_integrations"]'::jsonb, FALSE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.v14_categories (slug, names_i18n, sort_order, is_active) VALUES
  ('office-furniture', '{"vi":"Nội thất văn phòng","en":"Office Furniture","zh":"办公家具","ja":"オフィス家具","ko":"사무용 가구"}'::jsonb, 1, TRUE),
  ('it-hardware', '{"vi":"Thiết bị công nghệ","en":"IT Hardware","zh":"IT硬件设备","ja":"IT機器","ko":"IT 장비"}'::jsonb, 2, TRUE),
  ('office-supplies', '{"vi":"Vật tư văn phòng","en":"Office Supplies","zh":"办公用品","ja":"事務用品","ko":"사무용품"}'::jsonb, 3, TRUE),
  ('corporate-services', '{"vi":"Dịch vụ doanh nghiệp","en":"Corporate Services","zh":"企业服务","ja":"法人サービス","ko":"기업 서비스"}'::jsonb, 4, TRUE),
  ('commercial-spaces', '{"vi":"Văn phòng & mặt bằng","en":"Offices & Spaces","zh":"办公与商业空间","ja":"オフィス・商業空間","ko":"사무실 및 상업 공간"}'::jsonb, 5, TRUE)
ON CONFLICT (slug) DO NOTHING;
