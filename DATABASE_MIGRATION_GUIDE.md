# Database Migration Guide (BIZBOX 360 V15.0)

This guide aligns directly with the repository migration files:
- Schema migration: `supabase/migrations/` (34 PostgreSQL tables, RLS on 31 tenant/user tables, append-only audit trigger)
- Guarded demo seed: `supabase/seed_demo.sql`
- Detailed Supabase instructions: see `SUPABASE_MIGRATION_GUIDE.md` and `SUPABASE_SETUP_GUIDE.md`

## Steps (One-Time Setup)
1. Create a Supabase project (PostgreSQL 15+).
2. Apply migrations using Supabase CLI (`supabase db push`) or the SQL Editor in chronological order.
3. Verify RLS policies are enabled on all tenant-scoped tables before setting `APP_MODE=CONNECTED_STAGING`.
4. Only run `supabase/seed_demo.sql` in non-production environments. Never seed synthetic demo rows as verified real-world entities.
5. Configure server-only `DATABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel project settings (never expose via `VITE_*`).

## Safety Notice
In `DEMO_MODE`, the application does not require a live database and fails closed outside `DEMO_MODE` if `DATABASE_URL` is unavailable.
