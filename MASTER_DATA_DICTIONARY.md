# BIZBOX 360 V10.1 — Master Data Dictionary (`MD01`–`MD40`)

Each master data domain is declared in `src/data/businessUniverseTaxonomies.ts#MASTER_DATA_DOMAINS` and maps directly to its canonical repository.

| Domain ID | Name (EN) | Name (VI) | Canonical Repository | Primary Key | Default Classification | Importable |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| MD01–MD03 | Industry, Sub-Industry & Business Taxonomy | Ngành, Phân ngành & Phân loại DN | `businessUniverseTaxonomies.ts#INDUSTRY_SECTORS` | `code` | `PUBLIC_REFERENCE` | Yes |
| MD04 | Company Master | Hồ sơ Doanh nghiệp Số | `ecosystemSeed.ts#SEED_COMPANIES` | `id` | `DEMO` | Yes |
| MD05 | Entrepreneur Master | Danh bạ Doanh nhân (Consent) | `businessUniverseEntities.ts#ENTREPRENEUR_DIRECTORY` | `id` | `DEMO` | Yes (`consent_confirmed=true`) |
| MD06 | Brand Master | Bách khoa Thương hiệu | `businessUniverseEntities.ts#BRAND_ENCYCLOPEDIA` | `id` | `PENDING_VERIFICATION` | Yes (`source_url` if `mall_verified=true`) |
| MD07 | Branch & Storefront Master | Chi nhánh & Gian hàng | `seed.ts` / `ecosystemSeed.ts` | `id` | `DEMO` | Yes |
| MD08 | Factory Master | Nhà máy & Xưởng SX | `businessUniverseEntities.ts#FACTORY_ATLAS` | `id` | `PENDING_VERIFICATION` | Yes |
| MD09–MD12 | Distributor, Supplier, Partner & Club Masters | Phân phối, NCC, Đối tác & CLB | `businessUniverseEntities.ts#DISTRIBUTION_RELATIONS` / `ecosystemSeed.ts` | `id` | `DEMO` | Yes |
| MD13–MD18 | Product, SKU, Variant, Pricing & Offer Masters | Sản phẩm & Danh mục | `seed.ts#SEED_PRODUCTS` | `sku` | `DEMO` | Yes |
| MD19–MD21 | Service, Rental & Space Masters | Dịch vụ, Thuê TB & Mặt bằng | `seed.ts` (`SEED_SERVICES`, `SEED_RENTALS`, `SEED_SPACES`) | `id` | `DEMO` | Yes |
| MD22–MD24 | Geography, Industrial Park & Logistics Nodes | Địa lý, KCN & Logistics | `businessUniverseEntities.ts#VIETNAM_GEO_NODES` | `id` | `PUBLIC_REFERENCE` | Yes |
| MD25–MD28 | Contact/Product Spheres, Power Teams & Supply Chains | Mẫu Hệ sinh thái & Chuỗi cung ứng | `businessUniverseTemplates.ts` | `code` | `PUBLIC_REFERENCE` | Template |
| MD29–MD31 | Demand, RFQ & Trade Opportunity Templates | Nhu cầu, RFQ & Cơ hội giao thương | `businessUniverseTemplates.ts#TRADE_OPPORTUNITY_TEMPLATES` | `code` | `PUBLIC_REFERENCE` | Template |
| MD32–MD37 | Events, Community, Trust, Rewards, Fund & Awards | Sự kiện, Cộng đồng, Tín nhiệm & Quỹ | `bizbox360Seed.ts` | `id` | `DEMO` | Controlled |
| MD38 | Media Asset Master | Kho Media & Bản quyền | `businessUniverseEntities.ts#MEDIA_PROVENANCE_REGISTRY` | `id` | `OWNER_MANAGED` | Yes |
| MD39 | Knowledge Master | Kho Tri thức B2B | `businessUniverseEntities.ts#KNOWLEDGE_ARTICLES` | `id` | `OWNER_MANAGED` | Yes |
| MD40 | Interlink Master | Đồ thị Liên kết Thực thể | `bizbox360Seed.ts#SEED_INTERLINKS` | `id` | `DEMO` | Yes |

For exact field schemas of every importable domain, inspect `DOMAIN_TEMPLATE_COLUMNS` in `src/lib/businessUniverseEngine.ts` or download the live UTF-8 BOM CSV templates from `/admin/data/import`.
