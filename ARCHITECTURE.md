# BIZBOX V2.0 — Architecture

## Runtime Architecture (Dual Local + Vercel Serverless)
- **Frontend**: React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + `lucide-react` + `recharts`.
- **Route Code Splitting**: `src/App.tsx` lazily loads non-home modules via `React.lazy()` + `<Suspense>`. `vite.config.ts` splits `vendor-react`, `vendor-charts`, and `vendor-icons`.
- **Shared Server Core (`/api/_shared/*`)**:
  - `catalogPricing.ts`: Authoritative offer registry and `validateAndPriceOrder()`. Zero client/image imports.
  - `aiService.ts`: Configurable server-only Gemini integration with `AbortController` timeout and deterministic fallback.
  - `platformInfo.ts`: Health status, honest adapter capability list, and feature flag state.
- **Vercel Serverless Functions (`/api/v1/*` + `/api/[...path].ts`)**: Mirrors Express endpoints in `server.ts`. `vercel.json` rewrites `/api/(.*)` directly to `/api/$1` and non-API paths to `/index.html`.
- **Local Development (`server.ts`)**: Mounts Express routes reusing `/api/_shared/*` alongside `vite.middlewares` on port 3000.

## State & Routing
- **Router (`/src/lib/router.ts`)**: History API pathname parser supporting 33+ routes, dynamic document `<title>` / `<meta>` / `canonical` / `robots` tags (`noindex, nofollow` unless `VITE_PUBLIC_INDEXING_ENABLED=true`).
- **Context (`/src/context/AppContext.tsx`)**: Holds workspace, active organization/role, cart, favorites, search history, recently viewed, orders, RFQs, bookings, rentals, viewings, and demo persistence helpers.
- **Adapter (`/src/lib/db/adapter.ts`)**: Schema v2 (`bizbox_v2_*`) with `v1` migration, safe JSON recovery, allowlisted import/export, and honest diagnostics.
