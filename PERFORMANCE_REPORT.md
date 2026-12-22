# BIZBOX V4.0 — Performance Architecture & Audit Notes

## Optimizations Applied
- Route-level lazy loading (`React.lazy` + `Suspense` + `RouteSkeleton`) across secondary modules and new V4 views (`/near-me`, `/one-request`).
- On-demand lazy loading for `BizboxMap` (`leaflet` JS/CSS stays out of the initial homepage bundle).
- `manualChunks` splitting in `vite.config.ts` (`vendor-react`, `vendor-charts`, `vendor-icons`).
- Compositor-only CSS motion utilities with `@media (prefers-reduced-motion: reduce)` compliance.
- `loading="lazy"` on `SafeImage` elements.
- `ErrorBoundary` wrapping `<main>` to isolate rendering failures.

## Verification Honesty Statement
- **Executed**: `vite build` bundle compilation, TypeScript check (`tsc --noEmit`), deterministic unit tests (`npm test`), and HTTP API/SPA smoke tests (`npm run smoke`).
- **Not Executed in This Sandbox**: Headless Lighthouse CI scoring (LCP/CLS/INP numeric scores) and real network-throttled mobile telemetry. Run Lighthouse locally or via Vercel Preview before claiming numeric Core Web Vitals targets.
