# BIZBOX 360 V17.0-RC — Master Data Reconciliation Report

**Date:** `2026-12-25`  
**Audit Method:** Programmatic unique-ID union across every data source (`src/data/*.ts`), verified automatically by `npm run test:tools` (zero duplicate IDs allowed).

## Why V16.0 Reported Lower Numbers Than V15.0 Targets

V15.0 targets were **cumulative totals** across V1–V15, whereas the V16.0 test only counted the **V15 expansion arrays** (`src/data/v15MasterData.ts`) in isolation:
- `177` products, `152` businesses, `50` services, `86` offices, `50` trade opportunities, and `18` events were only the **delta records added in V15**.

## Full Cross-Version Unique Reconciliation (V17.0-RC)

| Entity | Target | V1/V2 Seed | Demo Routed | V14 Exp | V14 Bulk | V15/V17 Exp | Combined Total | Unique IDs | Dupes | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Products** | `500` | `8` | `24` | `65` | `226` | `177` | `500` | **`500`** | `0` | **EXACT MATCH (500/500)** |
| **Businesses** | `200` | `6` | `0` | `48` | `0` | `152` | `206` | **`206`** | `0` | **EXCEEDS (+6)** |
| **Services** | `150` | `6` | `18` | `0` | `100` | `50` | `174` | **`174`** | `0` | **EXCEEDS (+24)** |
| **Offices & Spaces** | `100` | `4` | `0` | `0` | `0` | `96` *(+10 in V17)* | `100` | **`100`** | `0` | **EXACT MATCH (100/100)** |
| **Trade Opportunities** | `50` | `3` | `0` | `0` | `0` | `50` | `53` | **`53`** | `0` | **EXCEEDS (+3)** |
| **Unified Events** | `30` | `5` | `0` | `0` | `0` | `25` *(+7 in V17)* | `30` | **`30`** | `0` | **EXACT MATCH (30/30)** |

> *Separate legacy registries also present (not double-counted above):* `SEED_SELLERS` (`5`), `SEED_BRANDS` (`5`), `SEED_MANUFACTURERS` (`3`), `SEED_ORGANIZATIONS` (`2`), `SEED_TRADE_EVENTS` (`3`).

## Gaps Found & Resolved in V17.0-RC

- **Offices shortfall (-10):** Earlier V15 comment assumed `14` prior spaces, but `SEED_SPACES` actually contained `4` records (`4 + 86 = 90`). **Fixed:** expanded `V15_OFFICES_EXPANSION` to `96` valid DEMO spaces → **`100` unique**.
- **Events shortfall (-7 unified / -4 all):** Earlier V15 comment assumed `12` prior events, but `SEED_UNIFIED_EVENTS` contained `5` (`5 + 18 = 23`). **Fixed:** expanded `V15_EVENTS_EXPANSION` to `25` valid DEMO events → **`30` unique unified events** (`33` including 3 trade events).

## Data Honesty & Safety Classification

- Every expansion record carries `isDemo: true` and `classification: "DEMO"` (verified by `npm run test:tools`).
- `ROAR Coffee Roastery` remains strictly `PENDING_VERIFICATION`.
- Zero synthetic records are presented as live commercial transactions or verified real companies.
