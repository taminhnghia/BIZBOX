# BIZBOX V2.0 — Database Schema

## Demo Mode Storage (Schema v2)
- Stored in browser `localStorage` under prefix `bizbox_v2_*` via `/src/lib/db/adapter.ts`.
- Automatically migrates legacy `bizbox_v1_*` records on load.
- Supports JSON snapshot export, allowlisted JSON import, and full demo reset from `/account`.
- **No external database is connected in `DEMO_MODE`.**

## PostgreSQL / Supabase Migration Blueprint
The target relational schema for commercial production is defined at:
- `/supabase/migrations/20261222_bizbox_v2_schema.sql`

Includes tenant-isolated tables for organizations, branches, memberships/roles, canonical products, seller offers, tiered pricing, orders (with unique `idempotency_key`), sub-orders, RFQs, quotes, services, bookings, office spaces, rentals, assets, commission rules, feature flags, and audit logs, along with Row-Level Security (RLS) policy blueprints.

This migration is inactive during `DEMO_MODE`.
