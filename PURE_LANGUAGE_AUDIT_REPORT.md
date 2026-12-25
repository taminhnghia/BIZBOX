# BIZBOX 360 V13.1 — Pure Language Audit Report

Generated from `npm run i18n:audit` (`scripts/i18n-audit.mjs`).

## Repository Inventory
- **Source files (`src/`):** 121
- **API files (`api/`):** 28
- **Total scanned files:** 149
- **Files containing Vietnamese copy:** 106
- **Parsed application routes (`RouteName`):** 147

## Pattern Inventory (Non-Comment Lines, Before Allowlist Filtering)

Note: Counts below include internal TypeScript enums, data-layer disclaimers, and server identifiers (e.g., `runtimeMode === 'DEMO_MODE'`). User-facing violations are enforced separately by `npm run i18n:leakage`.

| Pattern | Total Hits | Files |
| --- | ---: | ---: |
| `DEMO_MODE` literal | 87 | 41 |
| Bilingual `(RFQ)` | 5 | 5 |
| `Seller Studio` literal | 11 | 7 |
| `Buyer Studio` literal | 6 | 5 |
| `Brand Center` literal | 2 | 2 |
| `Project Room` literal | 9 | 6 |
| `Admin Control Tower` literal | 6 | 5 |
| `BIZBOX Mall` literal | 7 | 7 |
| Stale `V13.0` / `13.0.0` ref | 0 | 0 |

## Distribution by Directory

| Directory | Files | Pattern Hits |
| --- | ---: | ---: |
| `src/components/` | 10 | 5 |
| `src/modules/` | 51 | 41 |
| `src/lib/` | 41 | 21 |
| `src/data/` | 14 | 34 |
| `src/context/` | 3 | 2 |
| `api/` | 28 | 30 |

## Controlled Exceptions (`I18N_ALLOWLIST`)
36 documented allowlist tokens across 6 categories are maintained in `src/lib/i18nUnified.ts`:
- Brand & ecosystem proper names (`BIZBOX`, `BIZBOX 360`, `NEXO`, `ROAR Coffee Roastery`, etc.)
- International technical/trade standards (`ISO`, `VAT`, `OEM`, `ODM`, `MOQ`, `FOB`, `CIF`, `QR`, `SLA`, `API`, `URL`, `PDF`, `CSV`, `UTF-8`, `ESG`, `CSR`, `VSIC`, `KPI`, `ERP`, `CRM`, `vCard`, `OpenStreetMap`)
- Legal identifiers, transaction codes, URLs, and user-entered content.
