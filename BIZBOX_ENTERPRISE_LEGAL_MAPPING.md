# BIZBOX Enterprise Legal Mapping (Superseded by Official Owner Decision)

**OFFICIAL OWNER DECISION (TIM)**:
> `ROAR Coffee` is a commercial brand owned by **`CÔNG TY CỔ PHẦN ĐẦU TƯ AG`**. Both share **one legal entity** and **one tax identification number**.

| Node | Node Type | Legal Entity | Tax ID (MST) | Legal Address | Production DB `org_id` | Status |
| --- | --- | --- | --- | --- | --- | --- |
| **AG** | Legal Entity + Corporate Brand | `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `PENDING_OWNER_INPUT` | `VERIFIED_OWNER_DECISION` |
| **ROAR Coffee** | Commercial Brand *(owned by AG)* | `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` *(shared)* | *(shares AG tax ID — never duplicate)* | *(shares AG or separate branch — pending input)* | *(same `org_id` as AG)* | `VERIFIED_OWNER_DECISION` |

## Quarantined Legacy Strings
- `src/data/seed.ts:515`: `"Công ty TNHH ROAR Coffee (VAT 8%)"` — **superseded / quarantined DEMO string**.
- `00000000-0000-4000-8000-0000000000a6` / `...00b0`: **automated test fixtures only**.

See full details in `AG_ROAR_LEGAL_ENTITY_MAPPING.json` and `BIZBOX_AG_ROAR_ORGANIZATION_MAPPING.json`.
