# DEPLOYMENT_GUIDE.md — Vercel & Node Hosting

## Vercel Static Demo Deployment
1. Push repository to GitHub/GitLab.
2. Import project in Vercel (Framework Preset: **Vite**).
3. Build command: `npm run build` · Output directory: `dist`.
4. `vercel.json` is pre-configured for SPA routing.
5. No mandatory environment variables are required for `DEMO_MODE`. Client falls back cleanly to deterministic local handlers if `/api/*` is not hosted separately.

## Full-Stack Node Deployment (with `/api/v1` & Optional Gemini AI)
- Development: `npm run dev` (`tsx server.ts` on port `3000`).
- Optional secret: Set `GEMINI_API_KEY` server-side to enable live Gemini Interactions API (`gemini-helium`) in `/api/v1/ai/assist`. Never expose `GEMINI_API_KEY` with a `VITE_` prefix.
- Ensure `FEATURE_DEMO_ROLE_SWITCH=false` before connecting production user data.
