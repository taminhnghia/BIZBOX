# BIZBOX 360 V19.0.0-RC.2 — Real Performance Measurement Report

**Measurement Environment:** Isolated clean `vite build` (`vite v8.4.5`, Rolldown, Node.js `v22.24.0`).  
**Honest Note:** Entry bundle size is **NOT** total initial page load. Both numbers are measured and reported separately below. No synthetic Lighthouse/Core Web Vitals scores are fabricated.

## 1. Real Total Initial Page Transfer (Every File Referenced by `dist/index.html`)
| Asset | Raw Size | Gzip Size | Loaded on Initial `/`? |
| :--- | ---: | ---: | :-: |
| `assets/index-DPW2AMdx.js` | `348.48 kB` | `89.69 kB` | Yes (entry) |
| `assets/rolldown-runtime-BLXQ4ufn.js` | `0.78 kB` | `0.45 kB` | Yes |
| `assets/vendor-react-BEdKP0mv.js` | `394.51 kB` | `119.22 kB` | Yes |
| `assets/vendor-icons-j-52ywEq.js` | `27.91 kB` | `9.07 kB` | Yes |
| `assets/i18n-core-CS9VDDeR.js` | `127.53 kB` | `47.49 kB` | Yes |
| `assets/data-core-seed-CHx5mSye.js` | `108.15 kB` | `32.03 kB` | Yes |
| `assets/data-ecosystem-seed-fpxjfV_u.js` | `87.31 kB` | `23.93 kB` | Yes |
| `assets/index-Cqy12Uce.css` | `44.33 kB` | `9.06 kB` | Yes |
| **`assets/vendor-charts-gGZwXnpn.js`** *(recharts)* | `481.43 kB` | `137.49 kB` | **NO (lazy only: `/admin`, `/insights`)** |

## 2. Before vs After RC.2 (`vendor-charts` Preload Removal)
| Metric | V19.0.0-RC.1 | V19.0.0-RC.2 | Actual Delta |
| :--- | ---: | ---: | ---: |
| Entry chunk (`index-*.js`) | `348.64 kB` (`89.64 kB` gz) | `348.48 kB` (`89.64 kB` gz) | Maintained < 400 kB |
| **Total Initial JS Transfer** | `1,576.25 kB` (`458.26 kB` gz) | **`1,094.66 kB` (`321.88 kB` gz)** | **`-481.59 kB` (`-136.38 kB` gz, `-30.6%`)** |
| **Total Initial JS + CSS Transfer** | `1,621.27 kB` (`467.44 kB` gz) | **`1,138.99 kB` (`330.94 kB` gz)** | **`-482.28 kB` (`-136.50 kB` gz)** |
| `CHARTS_PRELOADED` in `dist/index.html` | `true` (bug!) | **`false` (fixed)** | Lazy on `/admin` & `/insights` |
| Production build time | `1.50s` | **`1.44s`** | `0` warnings |

## 3. Remaining Optimization Note (Future Connected Production)
- `data-core-seed` (`108.15 kB`) and `data-ecosystem-seed` (`87.31 kB`) are required in zero-credential `DEMO_MODE`; when `PRODUCTION_MODE` switches to live Supabase API queries, consider replacing static imports in React contexts with async API loaders to drop initial JS transfer further.
- Real-browser **LCP / CLS / INP** and cold/warm cache timings remain **NOT_RUN** until Playwright/Lighthouse executes against the deployed URL.
