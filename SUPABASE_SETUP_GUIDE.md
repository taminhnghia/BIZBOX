# BIZBOX 360 V14.0 — Supabase Setup Guide

Official portal: `https://supabase.com/`

## 1. Create Project
1. Create a Supabase project in your target region (e.g., Singapore `ap-southeast-1` for low Vietnam latency).
2. Store the database password safely in your password manager (never commit to Git).

## 2. Copy Safe Placeholders
From Supabase project API & database settings, populate your host env (not Git):
- `SUPABASE_URL` & `VITE_SUPABASE_URL`
- `SUPABASE_ANON_KEY` & `VITE_SUPABASE_ANON_KEY` (public browser-safe key only)
- `SUPABASE_SERVICE_ROLE_KEY` (server-only — NEVER expose in client bundles)
- `DATABASE_URL` (pooled PostgreSQL connection string for production)

## 3. Create 3 Storage Buckets
Match the policy enforced by `api/_shared/supabaseAdapter.ts`:
1. `public-product-media` — Public read, image MIME only (`image/png`, `image/jpeg`, `image/webp`), max 5 MB.
2. `private-verification-docs` — Private (signed URLs only), PDF/PNG/JPEG, max 10 MB.
3. `private-financial-docs` — Private (signed URLs only), PDF/CSV/PNG/JPEG, max 10 MB.

## 4. Verify Connection
Open `/integration-control` or call `GET /api/v1/auth/config` and `GET /api/v1/storage/upload-policy`.
