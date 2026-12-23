# BIZBOX 360 V12.0 — Migration Guide

## Upgrading from V11.0.0 to V12.0.0

### 1. Runtime Mode & Environment Variables
- `APP_MODE=DEMO_MODE` continues to work with zero credentials and all 13 commercial flags locked to `false`.
- Replace legacy `APP_MODE=CONNECTED_MODE` with `APP_MODE=CONNECTED_STAGING` (or `PRODUCTION_MODE`).
- New optional variables in `.env.example`:
  - `STAGING_DATABASE_URL=""`
  - `FEATURE_ALLOW_DEMO_FALLBACK="false"`
  - `GDPR_DELETION_SLA_DAYS="30"`

### 2. Database Migration (Staging / Production Only)
Apply after V2 (`20261222_bizbox_v2_schema.sql`) and V11 (`20261223_bizbox_v11_schema.sql`):
```sql
\i supabase/migrations/20261224_bizbox_v12_production.sql
```
Before enabling `CONNECTED_STAGING` or `PRODUCTION_MODE`, attach a live PostgreSQL pool via `attachLiveDbExecutor()` in `api/_shared/durableStores.ts`. Until attached, transactional endpoints fail closed with HTTP `503`.

### 3. New Routes & API Endpoints
- UI routes: `/super-id`, `/readiness`
- API endpoints:
  - `GET /api/v1/readiness`
  - `GET /api/v1/pricing/parity`
  - `GET /api/v1/account/export`
  - `POST /api/v1/account/deletion-request` (requires `{"confirmation":"DELETE MY ACCOUNT"}`)
