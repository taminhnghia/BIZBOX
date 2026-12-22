# BIZBOX V4.0 — Media Asset Registry

All active imagery lives locally inside `/src/assets/images/` and is copied to `dist/src/assets/` during `vite build` via the `copy-unbundled-src-assets` plugin in `vite.config.ts`. No external unverified image hotlinks are used.

| Asset ID | File Path | Category | Aspect | Source Type |
| --- | --- | --- | --- | --- |
| `img-hero-office` | `/src/assets/images/hero_bizbox_office_1797952819893.jpg` | Office Workspace | 16:9 | `ai_generated_demo` |
| `img-ergo-chair` | `/src/assets/images/mall_ergonomic_chair_1797952821624.jpg` | Office Furniture | 4:3 | `ai_generated_demo` |
| `img-office-desks` | `/src/assets/images/factory_office_desks_1797952821866.jpg` | Factory Direct Furniture | 4:3 | `ai_generated_demo` |
| `img-coworking-space` | `/src/assets/images/space_hcmc_coworking_1797952823146.jpg` | Office Space | 16:9 | `ai_generated_demo` |
| `img-rental-printer` | `/src/assets/images/rental_it_printer_1797952818824.jpg` | Equipment Rental | 4:3 | `ai_generated_demo` |
| `img-office-cleaning` | `/src/assets/images/service_office_cleaning_1797952820209.jpg` | Office Services | 4:3 | `ai_generated_demo` |

Registered programmatically in `src/data/mediaRegistry.ts` with automated existence verification in `scripts/run-tests.ts`.
