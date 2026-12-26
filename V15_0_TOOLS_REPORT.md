# BIZBOX 360 V15.0 — Tools Report (60 Utilities)

All 60 utilities (`T001`–`T060`) are implemented in `src/lib/toolsCatalogA.ts` (`T001`–`T030`) and `src/lib/toolsCatalogB.ts` (`T031`–`T060`), orchestrated by `src/lib/toolsEngine.ts`, and exposed at `/tools`, `/tools/:slug`, and `GET /api/v1/tools/catalog`.

## Category Coverage
1. **Finance & Business (`T001`–`T010`):** Selling Price, Profit, Profit Margin, Markup, Break-Even, ROI, Discount, VAT, Cash Flow, Revenue Growth.
2. **Procurement & Supply (`T011`–`T020`):** Quote Comparison, Total Procurement Cost, Volume Pricing, Shipping Cost, EOQ, Safety Stock, Reorder Point, Inventory Turnover, Supplier Scorecard, Procurement Budget.
3. **Office (`T021`–`T030`):** Office Area, Office Rent, Cost per Employee, Equipment List, Setup Budget, Rent vs Buy, Electricity Cost, Water Cost, Depreciation, Beverage Budget.
4. **HR & Governance (`T031`–`T040`):** Net Salary, Total HR Cost, Cost per Hire, Labor Productivity, Turnover Rate, Task Assignment Matrix, KPI Generator, Work Plan Generator, Permission Matrix, Org Chart Generator.
5. **Marketing & Sales (`T041`–`T050`):** CAC, CLV, Conversion Rate, ROAS, Marketing Budget, QR Code Generator, Digital Business Card (vCard 3.0), Company Profile Draft, Product Copy Generator, Communication Plan.
6. **International Trade (`T051`–`T060`):** Currency Converter (user-entered rate), Unit Converter, Import Landed Cost, Cargo Volume (CBM), Container Capacity, Incoterms® 2020 Reference, Timezone Converter, Offline 5-Language Business Phrasebook, RFQ Template Generator, International Partnership Letter.

## Honesty & Accuracy Controls
- No fabricated live exchange rates (`T051` requires user-entered rate).
- Tax, VAT, utility tariff, insurance, and import duty calculators display explicit editable-parameter disclaimers (`T008`, `T027`, `T028`, `T029`, `T031`, `T032`, `T053`).
- `T058` uses a deterministic curated 5-language phrasebook — zero fake live AI claims.
- Calculation history persists in browser `localStorage` in Demo Mode until Supabase Auth is configured for account sync.
