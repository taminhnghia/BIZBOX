# OWNER SETUP GUIDE — BIZBOX 360 V24.0 (TIM / Mr. Dot)

## One-Time Setup Steps (After Code Review)
1. **Sync GitHub & Vercel:** Review the V24.0 diff in Google AI Studio, sync to `taminhnghia/BIZBOX`, and verify Vercel staging/preview build before promoting to production (`https://bizbox-nine.vercel.app`).
2. **Apply Migration #15 Manually (When Approved):** Follow `docs/V24_MIGRATION_MANIFEST_AND_ROLLBACK.md` to dry-run and apply `supabase/migrations/20270101_v24_0_business_ecosystem_activation.sql` on Supabase `dknrnzxwgqkfdtscrqkv`.
3. **Private Storage Bucket:** Confirm bucket `private-verification-docs` remains private (no public read) for onboarding documents.
4. **Commercial Flags:** Keep all 13 existing + 3 new V24.0 commercial feature flags set to `false` until explicit business go-live approval.
5. **TIM Ecosystem Connect (Optional):** Only configure `TIM_TECH_HUB_API_URL`, `NEXO_ERP_API_URL`, `VINAOFFICE_API_URL`, etc. in server-side Vercel env vars (never `VITE_`) when target services are ready; set `<KEY>_VERIFIED=true` only after a real verified probe.
6. **Domain Readiness:** When ready to attach `bizboxvietnam.com`, update `APP_URL` in Vercel env vars to `https://bizboxvietnam.com` and add the redirect URL in Supabase Auth + Google OAuth Console.
