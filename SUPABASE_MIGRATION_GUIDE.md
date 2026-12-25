# BIZBOX 360 V14.0 — Supabase Migration Guide

## Migration File
- Schema & RLS: `supabase/migrations/20261226_bizbox_v14_production_foundation.sql`
  - 34 UUID-keyed tables, foreign keys, unique constraints, indexes
  - Helper functions: `v14_current_user_org_ids()`, `v14_is_platform_admin()`
  - Immutable append-only audit log trigger: `trg_v14_audit_immutable`
  - Row Level Security enabled across all 31 tenant/user tables
  - Zero fictional data inserted
- Optional demo-only seed: `supabase/seed_demo.sql`
  - Guarded by `SET app.bizbox_seed_env = 'DEMO_MODE'` so it raises an exception if accidentally run in production.

## Apply to Staging First
1. Run `supabase/migrations/20261226_bizbox_v14_production_foundation.sql` inside Supabase SQL Editor (or `psql "$STAGING_DATABASE_URL" -f ...`).
2. Verify all 34 tables and RLS status are enabled.
3. Only in staging/demo databases, run `supabase/seed_demo.sql` after explicitly setting `app.bizbox_seed_env = 'DEMO_MODE'`.
4. Never run `seed_demo.sql` against `PRODUCTION_MODE`.
