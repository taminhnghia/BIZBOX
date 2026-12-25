# BIZBOX 360 V14.0 — Google OAuth Setup Guide

Official portal: `https://console.cloud.google.com/`

## Setup Steps
1. Create an OAuth consent screen and add authorized domains for your production domain and Supabase callback domain.
2. Create an OAuth 2.0 Web Client ID.
3. Add authorized redirect URI from your Supabase Auth Google provider settings (`https://<project-ref>.supabase.co/auth/v1/callback`).
4. Paste Client ID and Client Secret into **Supabase Auth → Providers → Google** and optionally mirror in server env (`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`).
5. Add allowed site redirect URL `https://bizbox-nine.vercel.app/auth/callback` in Supabase Auth URL configuration.
6. The frontend uses `buildSupabaseGoogleOAuthUrl()` in `src/lib/supabaseClient.ts` — client secrets never enter browser bundles.
