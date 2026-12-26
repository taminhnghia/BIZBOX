# BIZBOX 360 V17.0-RC — Performance & Bundle Analysis Report

**Date:** `2026-12-25`  
**Note:** Exact byte/gzip measurements from `vite build`. No synthetic Lighthouse scores claimed (`NOT_RUN` because `CHROMIUM_ABSENT`).

## Why Total `dist/` Is 13 MB (Not Loaded on Startup!)

| Directory | Disk Size | Purpose | Loaded at First Paint? |
| :--- | :---: | :--- | :---: |
| `dist/src/assets` | `5.7 MB` | Unbundled images copied by `vite.config.ts` (`copy-unbundled-src-assets`) | On-demand per visible `<img>` |
| `dist/assets` | `5.0 MB` | All JS + CSS bundles across initial shell + lazy route chunks | Only entry + vendor-react + vendor-icons + CSS |
| `dist/brand` | `1.9 MB` | Brand logos, icons, OG social previews | Only active header logo/favicon |

## Exact Measured JS/CSS Chunks (`dist/assets`)

| Chunk | Raw Bytes | Gzipped Bytes | Loading Strategy |
| :--- | :---: | :---: | :--- |
| `index-*.js` | `835,653 B` (~816 KB) | **`213,371 B` (~208 KB)** | Initial entry |
| `vendor-react-*.js` | `540,923 B` (~528 KB) | **`102,238 B` (~100 KB)** | Initial vendor |
| `vendor-icons-*.js` | `59,080 B` (~58 KB) | **`10,890 B` (~11 KB)** | Initial vendor |
| `index-*.css` | `58,907 B` (~58 KB) | **`10,073 B` (~10 KB)** | Initial stylesheet |
| **Initial JS+CSS Total** | **`1,494,563 B` (~1.42 MB)** | **`336,572 B` (~329 KB)** | Loaded on startup |
| `vendor-charts-*.js` | `1,131,927 B` (~1.1 MB) | `257,438 B` (~251 KB) | Lazy chunk (charts only) |
| `ToolsCenterView-*.js` | `324,865 B` (~317 KB) | `92,944 B` (~91 KB) | Lazy chunk (`/tools` only) |
| `BizboxMap-*.js` | `259,484 B` (~253 KB) | `59,145 B` (~58 KB) | Lazy chunk (Leaflet map only) |

## Recommended Post-RC Optimization Opportunities (No Feature Changes)
1. Convert legacy JPG brand images in `public/brand/` (`bizbox-thumbnail.jpg` 498K, `bizbox-avatar.jpg` 397K, `bizbox-favicon.jpg` 321K, `bizbox-logo.jpg` 273K) to WebP/AVIF for ~60–75% smaller brand payload.
2. Lazy-load large static catalog datasets (`v14CatalogExpansion.ts`, `v14CatalogBulk300.ts`, `v15MasterData.ts`) outside `index-*.js` to shrink initial gzip from `329 KB` toward `<220 KB`.
3. Run Lighthouse CI inside GitHub Actions after Chromium E2E goes green.
