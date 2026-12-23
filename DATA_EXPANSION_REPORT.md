# BIZBOX 360 V12.1 — Data Expansion Report

Reporting date: `2026-12-23` (honest target vs actual inventory; extends `V10.1` without fabricating real-world coverage).  
Live console: `/data-acquisition` (`GET /api/v1/data/acquisition`).

| Domain | Target | Actual | Shortfall | Classification Breakdown | Notes |
| :--- | ---: | ---: | ---: | :--- | :--- |
| Master Data Domains (`MD01`–`MD40`) | 40 | **40** | 0 | `PUBLIC_REFERENCE` / canonical mapped | All 40 domains linked without duplication |
| Industry Sectors (`MD01`) | 40 | **40** | 0 | `PUBLIC_REFERENCE`: 40 | Multilingual `vi`/`en`/`zh`/`ja`, no unverified VSIC codes |
| Priority Industry Classifications (V12.1) | 27 | **27** | 0 | Mapped onto `IND01–IND40` | Direct coverage audit in `/data-acquisition` |
| Subcategories (`MD02`) | 300 | **320** | 0 | `PUBLIC_REFERENCE`: 320 | 8 subcategories per sector |
| Contact Sphere Templates (`MD25`) | 50 | **50** | 0 | `OWNER_MANAGED`: 50 | Reusable complementary ecosystems |
| Product Sphere Templates (`MD26`) | 100 | **100** | 0 | `OWNER_MANAGED`: 100 | Reusable open product ecosystems |
| Power Team Templates (`MD27`) | 30 | **30** | 0 | `OWNER_MANAGED`: 30 | Templates only |
| Supply Chain Templates (`MD28`) | 30 | **30** | 0 | `OWNER_MANAGED`: 30 | 5-stage supply chain templates |
| Trade Opportunity Templates (`MD31`) | 100 | **100** | 0 | `OWNER_MANAGED`: 100 | Labeled `[Mẫu]` |
| Event & Community Templates (`MD32`/`MD33`) | 100 | **100** | 0 | `OWNER_MANAGED`: 100 | Excludes medical records |
| Companies (`MD04`) | 500 | **6** | **494** | `DEMO`: 6 | Ready for verified intake via Data Acquisition Console |
| Entrepreneurs (`MD05`) | 100 | **4** | **96** | `DEMO`: 4 | Voluntary consent-gated profiles |
| Brands (`MD06`) | 200 | **5** | **195** | `DEMO`: 4, `PENDING_VERIFICATION`: 1 | Includes `ROAR Coffee Roastery` (`PENDING_VERIFICATION`, `mallVerified: false`) |
| Canonical Products (`MD13`) | 3,000 | **8** | **2,992** | `DEMO`: 8 | Indexed architecture ready for 3,000+ SKUs |
| Services (`MD19`) | 500 | **6** | **494** | `DEMO`: 6 | Distinct from live vendor quotes |
| Factories (`MD08`) | 100 | **3** | **97** | `DEMO`: 2, `PENDING_VERIFICATION`: 1 | No fabricated capacities or certifications |
| Offices & Spaces (`MD21`) | 200 | **4** | **196** | `DEMO`: 4 | Approximate area-level OSM coordinates |
| Rental Equipment (`MD20`) | 50 | **4** | **46** | `DEMO`: 4 | BIZBOX Rental DEMO items |
| Vietnam Geo Nodes (`MD23`) | 63 | **10** | **53** | `PUBLIC_REFERENCE`: 10 | Roadmap `vn-admin-roadmap-v2026.12`; official dataset import pending |
| Knowledge Articles (`MD39`) | 100 | **8** | **92** | `OWNER_MANAGED`: 8 | Original internal B2B guides |

Zero real-world companies, suppliers, quotations, certifications, prices, trust scores, or administrative codes were fabricated to inflate counts.
