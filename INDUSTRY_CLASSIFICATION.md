# BIZBOX 360 V10.1 — Industry Classification

BIZBOX 360 V10.1 implements a **40-sector, 320-subcategory multilingual commercial taxonomy** (`IND01`–`IND40`) supporting Vietnamese (`vi`), English (`en`), Chinese (`zh`), and Japanese (`ja`).

## Sector Groups
1. **Agriculture & F&B (`agriculture_food`)**: `IND01`–`IND04` (Agriculture, Food, Beverage, Coffee & Tea).
2. **Industrial & Manufacturing (`industrial_mfg`)**: `IND09`–`IND16`, `IND20` (Machinery, Mechanical Engineering, Industrial Electrical, Plastics, Packaging, Textiles, Chemicals, Energy, Construction).
3. **Office & Technology (`office_tech`)**: `IND17`–`IND19`, `IND24`–`IND27` (Stationery, Office Equipment, Furniture, HVAC, Technology, Software, Telecommunications).
4. **Professional Services (`services_pro`)**: `IND21`–`IND23`, `IND28`–`IND34` (Real Estate, Building Management, Cleaning, Marketing, Accounting, Legal, HR, Finance & Insurance, Logistics, Import-Export).
5. **Commerce & Life (`commerce_life`)**: `IND05`–`IND08`, `IND35`–`IND40` (FMCG, Cosmetics, Personal Care, Mother & Baby, Retail, E-commerce, Education, Healthcare, Tourism & Horeca, Events & Sports).

## VSIC Policy
No unverified Vietnamese Standard Industrial Classification (VSIC) codes are fabricated. Each sector carries an honest `vsicReferenceNote` indicating official mapping requires verification against current statutory tables before commercial filing.

## Cross-Entity Linking
Every sector links cleanly in `/industry/:slug` to:
- Subcategories (8 per sector, **320 total**)
- Linked Contact Sphere codes (`CS001`–`CS050`)
- Matching Product Spheres, Power Teams, Supply Chains, Brands, Factories, Opportunity Templates, and Knowledge Articles via `getIndustryMetrics(slug)`.
