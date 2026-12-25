-- =============================================================================
-- BIZBOX 360 V14.0 — Production Foundation Schema & Row-Level Security (RLS)
-- File: supabase/migrations/20261226_bizbox_v14_production_foundation.sql
-- Type: Additive, Idempotent, UUID-keyed, Tenant-Isolated (PostgreSQL / Supabase)
--
-- IMPORTANT SAFETY RULES:
-- 1. Zero fictional demonstration records are inserted by this migration.
-- 2. All tenant-owned tables enforce Row-Level Security (RLS) using
--    public.v14_current_user_org_ids() so cross-organization access is blocked.
-- 3. Service role bypasses RLS exclusively on trusted server routes.
-- 4. Never store plaintext secrets, raw passwords, or payment credentials here.
-- 5. Keep all internal financial ledgers clearly distinct from licensed bank accounts.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION public.v14_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. User Profiles
CREATE TABLE IF NOT EXISTS public.v14_user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  avatar_url TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'vi' CHECK (preferred_locale IN ('vi', 'en', 'zh', 'ja', 'ko')),
  country_code CHAR(2) NOT NULL DEFAULT 'VN',
  time_zone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  mfa_enrolled BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending_deletion', 'deleted')),
  consent_marketing BOOLEAN NOT NULL DEFAULT FALSE,
  consent_updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Organizations
CREATE TABLE IF NOT EXISTS public.v14_organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  legal_name TEXT NOT NULL,
  trading_name TEXT,
  tax_id TEXT,
  country_code CHAR(2) NOT NULL DEFAULT 'VN',
  org_type TEXT NOT NULL DEFAULT 'business' CHECK (
    org_type IN ('individual', 'business', 'supplier', 'manufacturer', 'distributor', 'service_provider', 'property_owner', 'broker', 'community', 'platform')
  ),
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (
    verification_status IN ('unverified', 'pending_review', 'verified', 'rejected', 'suspended')
  ),
  default_currency TEXT NOT NULL DEFAULT 'VND' CHECK (default_currency IN ('VND', 'USD', 'CNY', 'JPY', 'KRW')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Roles & Permissions
CREATE TABLE IF NOT EXISTS public.v14_roles (
  code TEXT PRIMARY KEY,
  name_vi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('platform', 'organization', 'public')),
  requires_mfa BOOLEAN NOT NULL DEFAULT FALSE,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.v14_roles (code, name_vi, name_en, scope, requires_mfa, permissions) VALUES
  ('public_visitor', 'Khách tham quan', 'Public visitor', 'public', FALSE, '["catalog:read"]'::jsonb),
  ('individual_user', 'Người dùng cá nhân', 'Individual user', 'public', FALSE, '["catalog:read","booking:create"]'::jsonb),
  ('business_buyer', 'Người mua doanh nghiệp', 'Business buyer', 'organization', FALSE, '["catalog:read","rfq:write","order:create"]'::jsonb),
  ('business_owner', 'Chủ doanh nghiệp', 'Business owner', 'organization', FALSE, '["org:manage","order:approve","rfq:write","finance:read"]'::jsonb),
  ('procurement_employee', 'Nhân viên thu mua', 'Procurement employee', 'organization', FALSE, '["catalog:read","pr:write","rfq:write"]'::jsonb),
  ('supplier', 'Nhà cung cấp', 'Supplier', 'organization', FALSE, '["product:write","quote:write","order:fulfill"]'::jsonb),
  ('manufacturer', 'Nhà sản xuất', 'Manufacturer', 'organization', FALSE, '["product:write","quote:write","oem:manage"]'::jsonb),
  ('distributor', 'Nhà phân phối', 'Distributor', 'organization', FALSE, '["product:write","quote:write","inventory:manage"]'::jsonb),
  ('service_provider', 'Đơn vị dịch vụ', 'Service provider', 'organization', FALSE, '["service:write","booking:manage"]'::jsonb),
  ('property_owner', 'Chủ mặt bằng', 'Property owner', 'organization', FALSE, '["office:write","booking:manage"]'::jsonb),
  ('broker', 'Môi giới', 'Broker', 'organization', FALSE, '["office:read","lead:manage"]'::jsonb),
  ('community_organizer', 'Ban tổ chức cộng đồng', 'Community organizer', 'organization', FALSE, '["event:write","checkin:manage"]'::jsonb),
  ('moderator', 'Kiểm duyệt viên', 'Moderator', 'platform', TRUE, '["moderation:review","review:moderate"]'::jsonb),
  ('finance_admin', 'Quản trị tài chính', 'Finance administrator', 'platform', TRUE, '["finance:manage","refund:approve","audit:read"]'::jsonb),
  ('platform_admin', 'Quản trị nền tảng', 'Platform administrator', 'platform', TRUE, '["admin:manage","verification:review","integration:manage"]'::jsonb),
  ('super_admin', 'Quản trị cấp cao', 'Super administrator', 'platform', TRUE, '["*"]'::jsonb)
ON CONFLICT (code) DO NOTHING;

-- 4. Organization Memberships (multi-role capable per user+org)
CREATE TABLE IF NOT EXISTS public.v14_organization_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_code TEXT NOT NULL REFERENCES public.v14_roles(code),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'pending_approval', 'active', 'revoked')),
  invited_by UUID REFERENCES auth.users(id),
  approved_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, user_id, role_code)
);

CREATE INDEX IF NOT EXISTS idx_v14_memberships_user ON public.v14_organization_memberships (user_id, status);
CREATE INDEX IF NOT EXISTS idx_v14_memberships_org ON public.v14_organization_memberships (org_id, status);

-- Safe helper functions for RLS (SECURITY DEFINER avoids recursion)
CREATE OR REPLACE FUNCTION public.v14_current_user_org_ids()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT org_id
  FROM public.v14_organization_memberships
  WHERE user_id = auth.uid() AND status = 'active';
$$;

CREATE OR REPLACE FUNCTION public.v14_is_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.v14_organization_memberships
    WHERE user_id = auth.uid()
      AND status = 'active'
      AND role_code IN ('platform_admin', 'super_admin')
  );
$$;

-- 5. Business Profiles
CREATE TABLE IF NOT EXISTS public.v14_business_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL UNIQUE REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  industry_code TEXT,
  city TEXT,
  province TEXT,
  address_line TEXT,
  website TEXT,
  description_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  logo_path TEXT,
  cover_path TEXT,
  public_visible BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Business Verifications
CREATE TABLE IF NOT EXISTS public.v14_business_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (
    status IN ('draft', 'pending_review', 'needs_info', 'verified', 'rejected', 'expired')
  ),
  evidence_bucket TEXT NOT NULL DEFAULT 'private-verification-docs',
  evidence_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  submitted_by UUID REFERENCES auth.users(id),
  reviewed_by UUID REFERENCES auth.users(id),
  decision_note TEXT,
  verified_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Categories
CREATE TABLE IF NOT EXISTS public.v14_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.v14_categories(id),
  names_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Suppliers
CREATE TABLE IF NOT EXISTS public.v14_suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL UNIQUE REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  supplier_type TEXT NOT NULL CHECK (supplier_type IN ('manufacturer', 'distributor', 'trading_company', 'brand_owner', 'service_provider')),
  min_order_value_vnd BIGINT NOT NULL DEFAULT 0 CHECK (min_order_value_vnd >= 0),
  lead_time_days INTEGER CHECK (lead_time_days IS NULL OR lead_time_days >= 0),
  export_ready BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Products
CREATE TABLE IF NOT EXISTS public.v14_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES public.v14_suppliers(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.v14_categories(id) ON DELETE SET NULL,
  sku TEXT NOT NULL,
  slug TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'trading' CHECK (channel IN ('mall', 'factory', 'trading', 'clearance', 'rental')),
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  description_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  base_price_vnd BIGINT NOT NULL CHECK (base_price_vnd >= 0),
  vat_rate_pct NUMERIC(5,2) NOT NULL DEFAULT 8.00 CHECK (vat_rate_pct >= 0 AND vat_rate_pct <= 25),
  moq INTEGER NOT NULL DEFAULT 1 CHECK (moq >= 1),
  image_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  moderation_status TEXT NOT NULL DEFAULT 'draft' CHECK (moderation_status IN ('draft', 'pending_review', 'approved', 'rejected', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, sku),
  UNIQUE (slug)
);

CREATE INDEX IF NOT EXISTS idx_v14_products_cat_status ON public.v14_products (category_id, moderation_status);

-- 10. Product Variants
CREATE TABLE IF NOT EXISTS public.v14_product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.v14_products(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  variant_sku TEXT NOT NULL,
  attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
  price_vnd BIGINT NOT NULL CHECK (price_vnd >= 0),
  tier_pricing JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (org_id, variant_sku)
);

-- 11. Inventory
CREATE TABLE IF NOT EXISTS public.v14_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.v14_products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.v14_product_variants(id) ON DELETE CASCADE,
  warehouse_code TEXT NOT NULL DEFAULT 'MAIN',
  quantity_on_hand INTEGER NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
  quantity_reserved INTEGER NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Service Listings
CREATE TABLE IF NOT EXISTS public.v14_service_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.v14_categories(id),
  slug TEXT NOT NULL UNIQUE,
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  pricing_model TEXT NOT NULL DEFAULT 'quote' CHECK (pricing_model IN ('fixed', 'hourly', 'monthly', 'per_sqm', 'quote')),
  base_price_vnd BIGINT CHECK (base_price_vnd IS NULL OR base_price_vnd >= 0),
  service_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  moderation_status TEXT NOT NULL DEFAULT 'draft' CHECK (moderation_status IN ('draft', 'pending_review', 'approved', 'rejected', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Office & Commercial Property Listings
CREATE TABLE IF NOT EXISTS public.v14_office_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  space_type TEXT NOT NULL CHECK (
    space_type IN ('private_office', 'shared_office', 'meeting_room', 'virtual_office', 'event_space', 'commercial_premises', 'warehouse', 'equipment_rental')
  ),
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  city TEXT NOT NULL,
  district TEXT,
  area_sqm NUMERIC(10,2) CHECK (area_sqm IS NULL OR area_sqm > 0),
  monthly_rent_vnd BIGINT CHECK (monthly_rent_vnd IS NULL OR monthly_rent_vnd >= 0),
  deposit_months NUMERIC(4,2) NOT NULL DEFAULT 2.0,
  service_charge_vnd BIGINT NOT NULL DEFAULT 0 CHECK (service_charge_vnd >= 0),
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  image_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'available', 'booked', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Bookings
CREATE TABLE IF NOT EXISTS public.v14_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  office_listing_id UUID REFERENCES public.v14_office_listings(id) ON DELETE RESTRICT,
  service_listing_id UUID REFERENCES public.v14_service_listings(id) ON DELETE RESTRICT,
  broker_org_id UUID REFERENCES public.v14_organizations(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected')),
  total_estimated_vnd BIGINT NOT NULL DEFAULT 0 CHECK (total_estimated_vnd >= 0),
  notes TEXT,
  CHECK (ends_at > starts_at),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_v14_bookings_office_time ON public.v14_bookings (office_listing_id, starts_at, ends_at);

-- 15. Procurement Requests (PR / RFQ)
CREATE TABLE IF NOT EXISTS public.v14_procurement_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  reference_code TEXT NOT NULL UNIQUE,
  request_type TEXT NOT NULL CHECK (request_type IN ('single_product', 'multi_item', 'bulk', 'service', 'office_rental')),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'public', 'invited_only')),
  title TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  budget_vnd BIGINT CHECK (budget_vnd IS NULL OR budget_vnd >= 0),
  deadline_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'evaluating', 'awarded', 'closed', 'cancelled')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Quotations
CREATE TABLE IF NOT EXISTS public.v14_quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES public.v14_procurement_requests(id) ON DELETE CASCADE,
  supplier_org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  buyer_org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  currency TEXT NOT NULL DEFAULT 'VND' CHECK (currency IN ('VND', 'USD', 'CNY', 'JPY', 'KRW')),
  subtotal_vnd BIGINT NOT NULL CHECK (subtotal_vnd >= 0),
  vat_vnd BIGINT NOT NULL DEFAULT 0 CHECK (vat_vnd >= 0),
  shipping_vnd BIGINT NOT NULL DEFAULT 0 CHECK (shipping_vnd >= 0),
  total_vnd BIGINT NOT NULL CHECK (total_vnd >= 0),
  valid_until TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'revised', 'accepted', 'rejected', 'expired')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (request_id, supplier_org_id, version)
);

-- 17. Orders
CREATE TABLE IF NOT EXISTS public.v14_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  buyer_org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  seller_org_id UUID REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  idempotency_key TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'VND' CHECK (currency IN ('VND', 'USD', 'CNY', 'JPY', 'KRW')),
  subtotal_vnd BIGINT NOT NULL CHECK (subtotal_vnd >= 0),
  vat_vnd BIGINT NOT NULL DEFAULT 0 CHECK (vat_vnd >= 0),
  shipping_vnd BIGINT NOT NULL DEFAULT 0 CHECK (shipping_vnd >= 0),
  grand_total_vnd BIGINT NOT NULL CHECK (grand_total_vnd >= 0),
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (
    status IN ('draft', 'pending_approval', 'pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'completed', 'cancelled', 'refund_requested', 'refunded')
  ),
  created_by UUID REFERENCES auth.users(id),
  approved_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (buyer_org_id, idempotency_key)
);

-- 18. Order Items
CREATE TABLE IF NOT EXISTS public.v14_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.v14_orders(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  product_id UUID REFERENCES public.v14_products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.v14_product_variants(id) ON DELETE SET NULL,
  title_snapshot TEXT NOT NULL,
  unit_price_vnd BIGINT NOT NULL CHECK (unit_price_vnd >= 0),
  quantity INTEGER NOT NULL CHECK (quantity >= 1),
  vat_rate_pct NUMERIC(5,2) NOT NULL DEFAULT 8.00,
  line_total_vnd BIGINT NOT NULL CHECK (line_total_vnd >= 0)
);

-- 19. Payments (PayOS / manual bank transfer / verified gateway only)
CREATE TABLE IF NOT EXISTS public.v14_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.v14_orders(id) ON DELETE RESTRICT,
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL CHECK (provider IN ('payos', 'manual_bank_transfer')),
  provider_order_code BIGINT,
  payment_link_id TEXT,
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd > 0),
  currency TEXT NOT NULL DEFAULT 'VND',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired', 'cancelled')),
  verified_server_side BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, provider_order_code)
);

-- 20. Refund Records (controlled manual workflow until gateway supports auto-refund)
CREATE TABLE IF NOT EXISTS public.v14_refund_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.v14_orders(id) ON DELETE RESTRICT,
  payment_id UUID REFERENCES public.v14_payments(id) ON DELETE RESTRICT,
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd > 0),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'approved', 'rejected', 'processed_manually')),
  requested_by UUID REFERENCES auth.users(id),
  approved_by UUID REFERENCES auth.users(id),
  evidence_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. Membership Plans
CREATE TABLE IF NOT EXISTS public.v14_membership_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  billing_period TEXT NOT NULL CHECK (billing_period IN ('monthly', 'quarterly', 'annual', 'custom')),
  price_vnd BIGINT NOT NULL DEFAULT 0 CHECK (price_vnd >= 0),
  limits_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  features_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. Subscriptions
CREATE TABLE IF NOT EXISTS public.v14_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.v14_membership_plans(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'past_due', 'cancelled', 'expired')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  auto_renew_supported BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 23. Commissions (single-tier direct referral / transaction fee only — NO MLM)
CREATE TABLE IF NOT EXISTS public.v14_commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  source_order_id UUID REFERENCES public.v14_orders(id) ON DELETE SET NULL,
  source_booking_id UUID REFERENCES public.v14_bookings(id) ON DELETE SET NULL,
  commission_type TEXT NOT NULL CHECK (commission_type IN ('transaction_fee', 'office_brokerage', 'direct_referral')),
  tier_level INTEGER NOT NULL DEFAULT 1 CHECK (tier_level = 1),
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd >= 0),
  status TEXT NOT NULL DEFAULT 'accrued' CHECK (status IN ('accrued', 'approved', 'reversed', 'settled_manually')),
  approved_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. Financial Ledgers (append-only internal accounting entries — NOT banking accounts)
CREATE TABLE IF NOT EXISTS public.v14_financial_ledgers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES public.v14_organizations(id) ON DELETE RESTRICT,
  ledger_code TEXT NOT NULL,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('platform_revenue', 'operating_alloc', 'development_alloc', 'reserve_alloc', 'rewards_alloc', 'community_alloc', 'surplus', 'reversal')),
  amount_vnd BIGINT NOT NULL,
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  reversal_of UUID REFERENCES public.v14_financial_ledgers(id),
  maker_user_id UUID REFERENCES auth.users(id),
  checker_user_id UUID REFERENCES auth.users(id),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (checker_user_id IS NULL OR checker_user_id <> maker_user_id)
);

-- 25. Community Events
CREATE TABLE IF NOT EXISTS public.v14_community_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title_i18n JSONB NOT NULL DEFAULT '{}'::jsonb,
  event_type TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
  location_text TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'ongoing', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 26. Event Registrations
CREATE TABLE IF NOT EXISTS public.v14_event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.v14_community_events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.v14_organizations(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'waitlisted', 'checked_in', 'cancelled')),
  checked_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, user_id)
);

-- 27. Reviews
CREATE TABLE IF NOT EXISTS public.v14_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  author_org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  author_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.v14_orders(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body TEXT NOT NULL,
  moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 28. Trust Evidence
CREATE TABLE IF NOT EXISTS public.v14_trust_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  evidence_type TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'verified', 'rejected', 'expired')),
  reviewed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 29. Appeals
CREATE TABLE IF NOT EXISTS public.v14_appeals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  subject_type TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'rejected')),
  resolved_by UUID REFERENCES auth.users(id),
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 30. Notifications
CREATE TABLE IF NOT EXISTS public.v14_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES public.v14_organizations(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('in_app', 'email')),
  template_code TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'vi' CHECK (locale IN ('vi', 'en', 'zh', 'ja', 'ko')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  delivery_status TEXT NOT NULL DEFAULT 'queued' CHECK (delivery_status IN ('queued', 'sent', 'delivered', 'failed', 'skipped')),
  retry_count INTEGER NOT NULL DEFAULT 0,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 31. Audit Logs (append-only)
CREATE TABLE IF NOT EXISTS public.v14_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES public.v14_organizations(id) ON DELETE SET NULL,
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_role TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  outcome TEXT NOT NULL CHECK (outcome IN ('allowed', 'denied', 'error', 'simulated')),
  metadata_redacted JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_v14_audit_org_time ON public.v14_audit_logs (org_id, created_at DESC);

-- Prevent mutation/deletion of audit logs at DB layer
CREATE OR REPLACE FUNCTION public.v14_block_audit_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are append-only and cannot be modified or deleted.';
END;
$$;

DROP TRIGGER IF EXISTS trg_v14_audit_immutable ON public.v14_audit_logs;
CREATE TRIGGER trg_v14_audit_immutable
  BEFORE UPDATE OR DELETE ON public.v14_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.v14_block_audit_mutation();

-- 32. Integration Configurations (metadata only — NEVER store raw secret values here)
CREATE TABLE IF NOT EXISTS public.v14_integration_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_configured' CHECK (
    status IN ('not_configured', 'configured', 'verification_pending', 'connected', 'connection_failed', 'disabled', 'restricted')
  ),
  environment_mode TEXT NOT NULL DEFAULT 'CONNECTED_STAGING',
  last_verified_at TIMESTAMPTZ,
  last_error_redacted TEXT,
  config_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 33. Webhook Events (idempotent replay prevention)
CREATE TABLE IF NOT EXISTS public.v14_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  signature_valid BOOLEAN NOT NULL DEFAULT FALSE,
  payload_hash TEXT NOT NULL,
  processing_status TEXT NOT NULL DEFAULT 'received' CHECK (processing_status IN ('received', 'processed', 'ignored_duplicate', 'failed')),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, event_id)
);

-- 34. Translation Records
CREATE TABLE IF NOT EXISTS public.v14_translation_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  namespace TEXT NOT NULL,
  key TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('vi', 'en', 'zh', 'ja', 'ko')),
  value TEXT NOT NULL,
  updated_by UUID REFERENCES auth.users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (namespace, key, locale)
);

-- Enable Row-Level Security on all tenant/user tables
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'v14_user_profiles',
    'v14_organizations',
    'v14_organization_memberships',
    'v14_business_profiles',
    'v14_business_verifications',
    'v14_suppliers',
    'v14_products',
    'v14_product_variants',
    'v14_inventory',
    'v14_service_listings',
    'v14_office_listings',
    'v14_bookings',
    'v14_procurement_requests',
    'v14_quotations',
    'v14_orders',
    'v14_order_items',
    'v14_payments',
    'v14_refund_records',
    'v14_subscriptions',
    'v14_commissions',
    'v14_financial_ledgers',
    'v14_community_events',
    'v14_event_registrations',
    'v14_reviews',
    'v14_trust_evidence',
    'v14_appeals',
    'v14_notifications',
    'v14_audit_logs',
    'v14_integration_configurations',
    'v14_webhook_events',
    'v14_translation_records'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END;
$$;

-- Key RLS Policies (self/tenant isolation + admin oversight)
DROP POLICY IF EXISTS v14_profiles_self ON public.v14_user_profiles;
CREATE POLICY v14_profiles_self ON public.v14_user_profiles
  FOR ALL USING (auth.uid() = id OR public.v14_is_platform_admin())
  WITH CHECK (auth.uid() = id OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_orgs_tenant_select ON public.v14_organizations;
CREATE POLICY v14_orgs_tenant_select ON public.v14_organizations
  FOR SELECT USING (id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_memberships_tenant_select ON public.v14_organization_memberships;
CREATE POLICY v14_memberships_tenant_select ON public.v14_organization_memberships
  FOR SELECT USING (user_id = auth.uid() OR org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_products_public_or_tenant ON public.v14_products;
CREATE POLICY v14_products_public_or_tenant ON public.v14_products
  FOR SELECT USING (moderation_status = 'approved' OR org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_products_tenant_write ON public.v14_products;
CREATE POLICY v14_products_tenant_write ON public.v14_products
  FOR ALL USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_orders_tenant ON public.v14_orders;
CREATE POLICY v14_orders_tenant ON public.v14_orders
  FOR SELECT USING (buyer_org_id IN (SELECT public.v14_current_user_org_ids()) OR seller_org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_payments_tenant ON public.v14_payments;
CREATE POLICY v14_payments_tenant ON public.v14_payments
  FOR SELECT USING (org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_notifications_self ON public.v14_notifications;
CREATE POLICY v14_notifications_self ON public.v14_notifications
  FOR ALL USING (user_id = auth.uid() OR org_id IN (SELECT public.v14_current_user_org_ids()) OR public.v14_is_platform_admin())
  WITH CHECK (user_id = auth.uid() OR public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_integrations_admin_only ON public.v14_integration_configurations;
CREATE POLICY v14_integrations_admin_only ON public.v14_integration_configurations
  FOR ALL USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_audit_admin_read ON public.v14_audit_logs;
CREATE POLICY v14_audit_admin_read ON public.v14_audit_logs
  FOR SELECT USING (public.v14_is_platform_admin() OR org_id IN (SELECT public.v14_current_user_org_ids()));

DROP POLICY IF EXISTS v14_webhooks_admin_only ON public.v14_webhook_events;
CREATE POLICY v14_webhooks_admin_only ON public.v14_webhook_events
  FOR SELECT USING (public.v14_is_platform_admin());

DROP POLICY IF EXISTS v14_translations_public_read ON public.v14_translation_records;
CREATE POLICY v14_translations_public_read ON public.v14_translation_records
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS v14_translations_admin_write ON public.v14_translation_records;
CREATE POLICY v14_translations_admin_write ON public.v14_translation_records
  FOR ALL USING (public.v14_is_platform_admin())
  WITH CHECK (public.v14_is_platform_admin());
