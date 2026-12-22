# BIZBOX 360 V10.0 — Data Migration & Recovery

Implemented in `src/lib/dataFoundation.ts` and `src/context/Bizbox360Context.tsx`.

## Non-Destructive V9 → V10 Migration
- `BIZBOX_360_SCHEMA_VERSION` is bumped to `10`.
- Storage key intentionally remains `'bizbox_v9_360_state'` so existing V9 demo sessions load smoothly without wiping user edits.
- New optional fields (`participantId`, `participantCount` on `EventRegistrationRecord`; `ownerOrgId`, `effectiveFrom`, `effectiveTo`, `auditHistory` on `InterlinkRecord`) are backward compatible.

## Snapshot Backup & Recovery
- Export: `exportBackupJson()` in Admin Control Tower (`/admin` → `Quản trị V10.0`).
- Import: `importBackupJson(raw)` runs `validateSnapshotEnvelope(raw)`:
  - Rejects empty files or files exceeding 2 MB.
  - Rejects invalid JSON or non-object payloads.
  - Rejects unsupported future schema versions (`schemaVersion > 10`).
  - Strips prototype-pollution keys (`__proto__`, `constructor`, `prototype`).

## Live Integrity Diagnostics
`runDataIntegrityCheck(...)` checks:
- Fund policy validity (finite, non-negative, total `<= 100%`).
- Negative or invalid fund category balances.
- Duplicate `(period, policyVersion)` revenue allocation entries.
- Orphan interlink source/target references against known entity keys.
- Browser storage warnings.
