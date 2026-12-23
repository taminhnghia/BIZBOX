# BIZBOX 360 V10.1 — Data Expansion Report

Reporting date: `2026-12-22` (exact live output from `src/lib/businessUniverseEngine.ts#computeUniverseInventory()`).

| Domain | Target | Actual | Shortfall | Classification Breakdown | Notes |
| :--- | ---: | ---: | ---: | :--- | :--- |
| Master Data Domains (`MD01`–`MD40`) | 40 | **40** | 0 | `PUBLIC_REFERENCE` / canonical mapped | All 40 domains linked to canonical repositories |
| Industry Sectors (`MD01`) | 40 | **40** | 0 | `PUBLIC_REFERENCE`: 40 | Multilingual `vi`/`en`/`zh`/`ja`, no unverified VSIC codes |
| Subcategories (`MD02`) | 300 | **320** | 0 | `PUBLIC_REFERENCE`: 320 | 8 subcategories per sector |
| Contact Sphere Templates (`MD25`) | 50 | **50** | 0 | `OWNER_MANAGED`: 50 | Reusable complementary ecosystems |
| Product Sphere Templates (`MD26`) | 100 | **100** | 0 | `OWNER_MANAGED`: 100 | Reusable open product ecosystems |
| Power Team Templates (`MD27`) | 30 | **30** | 0 | `OWNER_MANAGED`: 30 | Templates only (not verified teams) |
| Supply Chain Templates (`MD28`) | 30 | **30** | 0 | `OWNER_MANAGED`: 30 | 5-stage supply chain templates |
| Trade Opportunity Templates (`MD31`) | 100 | **100** | 0 | `OWNER_MANAGED`: 100 | Labeled `[Mẫu]`, separated from live buyer demand |
| Event & Community Templates (`MD32`/`MD33`) | 100 | **100** | 0 | `OWNER_MANAGED`: 100 | 30 `IMP` + 70 templates (no medical records) |
| Companies (`MD04`) | 500 | **6** | **494** | `DEMO`: 6 | Ready for CSV/XLSX/JSON import via Data Studio |
| Entrepreneurs (`MD05`) | 100 | **4** | **96** | `DEMO`: 4 | Voluntary consent-gated profiles |
| Brands (`MD06`) | 200 | **5** | **195** | `DEMO`: 4, `PENDING_VERIFICATION`: 1 | Includes `ROAR Coffee Roastery` (`PENDING_VERIFICATION`, `mallVerified: false`) |
| Products (`MD13`) | 3,000 | **8** | **2,992** | `DEMO`: 8 | Canonical DEMO catalog — import-ready for 3,000+ SKUs |
| Services (`MD19`) | 500 | **6** | **494** | `DEMO`: 6 | Distinct from live vendor quotes |
| Factories (`MD08`) | 100 | **3** | **97** | `DEMO`: 2, `PENDING_VERIFICATION`: 1 | No fabricated capacities or certifications |
| Offices & Spaces (`MD21`) | 200 | **4** | **196** | `DEMO`: 4 | Approximate area-level OSM coordinates |
| Rental Equipment (`MD20`) | 50 | **4** | **46** | `DEMO`: 4 | BIZBOX Rental DEMO items |
| Vietnam Geo Nodes (`MD23`) | 63 | **10** | **53** | `PUBLIC_REFERENCE`: 10 | Hubs/industrial parks with `historicalAliases` |
| Knowledge Articles (`MD39`) | 100 | **8** | **92** | `OWNER_MANAGED`: 8 | Original internal B2B guides |

No real-world companies, ratings, reviews, partnerships, capacities, medical records, or unverified VSIC codes were fabricated to inflate counts.
