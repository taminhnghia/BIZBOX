# BIZBOX 360 V15.0 — Master Data Summary

All records generated in V14.0 and V15.0 expansion files are **synthetic demonstration records** marked `isDemo: true`, `classification: 'DEMO'`, and (for companies) `verificationStatus: 'DEMO_UNVERIFIED'`.

| Domain | V14.0 Baseline | V15.0 Added | Unified Total | Primary Source |
| --- | ---: | ---: | ---: | --- |
| Products | 323 (`8+24+65+226`) | +177 | **500** | `seed.ts`, `demoMarketplaceExpansion.ts`, `v14CatalogExpansion.ts`, `v14CatalogBulk300.ts`, `v15MasterData.ts` |
| Expanded Businesses / Suppliers | 48 | +152 | **200** | `v14CatalogExpansion.ts`, `v15MasterData.ts` |
| Expanded Services | 100 | +50 | **150** (174 w/ base) | `v14CatalogBulk300.ts`, `v15MasterData.ts` |
| Expanded Offices & Spaces | 14 | +86 | **100** (104 w/ base) | `officeSpaceEngine.ts`, `v15MasterData.ts` |
| Trade Opportunities | — | +50 | **50** | `v15MasterData.ts` |
| Expanded Community Events | 12 | +18 | **30** | `communityEventsV2Engine.ts`, `v15MasterData.ts` |
| Business Utilities | 8 inline | +52 (replaced w/ 60) | **60** | `toolsCatalogA.ts`, `toolsCatalogB.ts` |
| Administration Modules | — | 30 | **30** | `v15EcosystemMeta.ts` |

## Integrity Rules
- Single canonical record per ID; multilingual labels stored inside the record (`vi`, `en`, `zh`, `ja`, `ko`) rather than duplicating business entities per language.
- Supplier roles are strictly differentiated: `manufacturer`, `brand_owner`, `distributor`, `trading`.
- `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`.
