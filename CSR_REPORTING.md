# BIZBOX 360 V9.0 — Voluntary CSR Reporting

## Export Engine
`generateCsrReportCsv(contributions, volunteerHoursTotal, campaignsCount)` in `src/lib/bizbox360Engine.ts` generates a **UTF-8 BOM** RFC 4180 CSV file downloadable from `/csr-report` / Community Impact Hub.

## Honest Disclosure
Every exported CSV begins with:
`BIZBOX 360 Voluntary Internal CSR Report (DEMO - NOT AUDITED ESG)`

This export is strictly a voluntary internal summary for demonstration and planning. It does **not** constitute audited ESG compliance, statutory sustainability reporting, or tax-deductible donation receipts.
