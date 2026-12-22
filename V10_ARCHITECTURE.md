# BIZBOX 360 V10.0 — Architecture

- **Package**: `bizbox-platform@10.0.0`
- **API Health Version**: `10.0.0-demo`
- **Deployment Target**: Zero-credential Vercel `DEMO_MODE` (React 19 + TypeScript + Vite + Tailwind CSS + Express/Vercel serverless `/api/v1/*`)
- **Brand Palette**: `#155EEF` (Primary Blue), `#FF7500` (Accent Orange), `#101828` (Ink), `#F5F7FA` (Surface), `#FFFFFF` (Card) · `Be Vietnam Pro` · Zero gradients.

## Architectural Layers
1. **Identity Layer (`src/lib/identity.ts`)**: Unified Business Super ID separating `SuperPerson`, `SuperOrganization`, `SuperMembership`, and multi-activity roles (`buyer`, `seller`, `manufacturer`, `distributor`, `service_provider`, `landlord`, `broker`, `sponsor`, `organizer`, `volunteer`). Prepared `AuthAdapter` interface (`demoAuthAdapter` active, `productionAuthAdapterStub` disabled).
2. **Data Foundation (`src/lib/dataFoundation.ts`)**: Schema v10 validation, prototype-safe snapshot envelope import (`__proto__`/`constructor`/`prototype` stripped), and `runDataIntegrityCheck(...)` surfaced in Admin Control Tower.
3. **Core Domain Engines**:
   - Marketplace & Server Pricing: `api/_shared/catalogPricing.ts`, `src/lib/catalogRepository.ts`, `src/lib/importExport.ts`
   - Ecosystem & Atlas: `src/lib/ecosystemEngine.ts`, `src/components/BizboxMap.tsx` (grid clustering + accessible list fallback)
   - BIZBOX 360 Engines: `src/lib/bizbox360Engine.ts` (Trust, Rewards, Fund Allocation V2, Event Engine V2, Interlink V2, formula-safe CSV export)
   - Unified Workflow Engine: `src/lib/workflowEngine.ts` (13 workflows, maker-checker, role & evidence guards)
   - Integration Gateway: `src/lib/integrationGateway.ts` (9 honest unverified connectors)
   - Revenue & Entitlement Engine: `src/lib/revenueEntitlements.ts` (12 commercial streams, overlap deduplication, bucket separation)
4. **Unified Shell & 6 Navigation Pillars (`src/components/NavigationShell.tsx`, `src/App.tsx`, `src/lib/router.ts`)**:
   - `1. Discover` · `2. Marketplace` · `3. Trade` · `4. Network` · `5. Events & Community` · `6. Business Workspace`
   - New V10 routes: `/command-center`, `/inbox`, `/activity`, `/tasks`, `/approvals`, `/notifications`, `/search`, `/integrations`, `/entitlements`.

## Commercial Isolation
All 13 production feature flags remain `false` server-side (`api/_shared/platformInfo.ts`). No live payment, donation, disbursement, reward redemption, or external ERP sync is active.
