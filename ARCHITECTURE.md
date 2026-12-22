# ARCHITECTURE.md — BIZBOX Modular Monolith

- Single repository, single unified application shell (`src/App.tsx`), single shared identity context (`src/context/AppContext.tsx`).
- **Design System**: Centralized CSS tokens (`src/index.css`) and TypeScript helpers (`src/lib/tokens.ts`), strictly zero gradients.
- **Data Separation**: Canonical products (`CanonicalProduct`) are strictly separated from seller offers (`SellerOffer`). Multiple sellers can attach tiered pricing, MOQ, VAT invoice issuer, fulfillment party, and warranty terms to one canonical product.
- **Fee Precedence Engine** (`src/lib/pricing.ts`): Higher precedence wins (`contract > campaign > category > channel default`) to prevent overlapping commission stacking. GMV is explicitly separated from platform revenue.
- **Repository Abstraction** (`src/lib/db/adapter.ts`): Swappable adapter supporting `LocalDemoAdapter` in `DEMO_MODE` and future Supabase/PostgreSQL in `CONNECTED_MODE`.
- **AI Service Layer** (`src/lib/ai.ts` + `server.ts`): Calls `/api/v1/ai/assist` using `@google/genai` Interactions API (`gemini-helium`) when `GEMINI_API_KEY` is configured server-side, or explicitly returns deterministic demo analysis labeled `demo_deterministic`.
- **Security Baseline**: Rate limiting, idempotency keys on `/api/v1/orders`, security headers, contact privacy masking on RFQs, server-only secrets, and no unauthorized escrow/wallet custody.
