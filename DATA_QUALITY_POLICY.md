# BIZBOX 360 V10.1 — Data Quality Policy

1. **No Fabrication Rule**: Never invent real-world companies, VSIC codes, ratings, reviews, partnerships, factory capacities, certifications, or market-size statistics.
2. **Honest Shortfall Reporting**: `computeUniverseInventory()` compares live records against Phase 140 targets and reports exact shortfalls in `/admin/data/quality`.
3. **Evidence Over Paid Status**: Paid subscriptions or sponsored placements never grant `VERIFIED` or `mallVerified: true`. Brand verification requires an auditable `source_url` and independent review.
4. **Pending Asset Transparency**: `ROAR Coffee Roastery` remains `PENDING_VERIFICATION` / `awaiting_approved_assets` / `mallVerified: false` until approved assets are supplied.
5. **Formula-Safe Exports**: All CSV templates and CSR exports pass through `escapeCsvCell()` to neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`).
6. **Duplicate & Identity Hygiene**: Import batches check normalized primary keys; distinct individuals with identical display names (e.g., two `Nguyễn Minh Tuấn` records) always retain distinct IDs.
7. **Geographic Precision Disclosure**: Seeded Vietnam hub and industrial-park coordinates are explicitly labeled `area_level_approximate` with `historicalAliases` preserved.
