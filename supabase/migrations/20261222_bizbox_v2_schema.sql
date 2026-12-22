-- BIZBOX V2.0 PostgreSQL / Supabase Migration Blueprint
-- Status: Prepared for future CONNECTED_MODE activation. NOT required in DEMO_MODE.

create extension if not exists "pgcrypto";

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tax_code text unique,
  city text,
  org_type text not null,
  monthly_budget_vnd bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null,
  role_id text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (org_id, user_id, role_id)
);

create table if not exists canonical_products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  brand_id text,
  manufacturer_id text,
  unit text not null,
  short_spec text,
  created_at timestamptz not null default now()
);

create table if not exists seller_offers (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references canonical_products(id),
  seller_id text not null,
  channel text not null check (channel in ('mall', 'factory', 'trading', 'clearance')),
  sku text not null,
  currency text not null default 'VND',
  unit_price_vnd bigint not null check (unit_price_vnd >= 0),
  vat_rate_percent numeric(5,2) not null default 8.00,
  moq integer not null check (moq >= 1),
  stock_qty integer not null check (stock_qty >= 0),
  delivery_fee_vnd bigint not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists parent_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  idempotency_key text unique not null,
  org_id uuid not null references organizations(id),
  currency text not null default 'VND',
  total_gmv_vnd bigint not null check (total_gmv_vnd >= 0),
  total_vat_vnd bigint not null check (total_vat_vnd >= 0),
  total_delivery_vnd bigint not null check (total_delivery_vnd >= 0),
  total_commission_vnd bigint not null check (total_commission_vnd >= 0),
  approval_status text not null default 'not_required',
  payment_status text not null default 'unpaid',
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id),
  actor_user_id uuid,
  role_id text not null,
  action text not null,
  target text not null,
  detail text,
  created_at timestamptz not null default now()
);

-- Baseline Tenant Isolation (RLS) — enable when activating Supabase Auth
alter table organizations enable row level security;
alter table memberships enable row level security;
alter table parent_orders enable row level security;
alter table audit_logs enable row level security;

-- Example tenant-scoped policies (requires Supabase auth.uid()):
-- create policy "org_member_select_orders" on parent_orders
--   for select using (
--     exists (
--       select 1 from memberships m
--       where m.org_id = parent_orders.org_id and m.user_id = auth.uid() and m.active = true
--     )
--   );
