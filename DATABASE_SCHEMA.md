# DATABASE_SCHEMA.md — PostgreSQL / Supabase-Ready Schema Blueprint

Core relational tables planned for `CONNECTED_MODE` (mirrored as TypeScript types in `src/data/types.ts`):

- **Identity & Tenancy**: `organizations`, `org_branches`, `departments`, `users`, `user_role_assignments` (25 roles), `audit_logs`
- **Catalog & Offers**: `brands`, `brand_authorizations` (scope, doc_ref, expires_at), `manufacturers`, `categories` (25 product + 21 service), `canonical_products`, `product_variants`, `sellers`, `seller_offers`, `price_tiers`, `contract_prices`, `warehouses`, `inventory`
- **Unified Commerce**: `carts`, `cart_items`, `parent_orders` (idempotency_key unique), `sub_orders`, `order_items`, `invoices`, `returns`, `disputes`
- **Services, Space & Rental**: `service_offerings` (9 pricing modes), `service_bookings`, `office_listings` (duplicate check status, broker attribution), `viewing_appointments`, `rental_equipment`, `rental_orders`, `setup_packages`
- **Procurement & Circular**: `rfq_requests`, `rfq_quotes`, `purchase_requisitions`, `blanket_pos`, `group_buy_campaigns`, `recurring_contracts`, `asset_registry`, `clearance_listings`
- **Monetization & Admin**: `pricing_policies` (precedence, effective_from, version), `subscription_plans`, `financial_planning_years`, `ecosystem_integrations`, `feature_flags`
