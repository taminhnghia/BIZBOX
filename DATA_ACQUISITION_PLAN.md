# BIZBOX 360 V12.1 — Data Acquisition Plan

Source modules:
- Engine: `src/lib/dataUniverseV2Engine.ts`
- Console UI: `src/modules/DataAcquisitionView.tsx` (route `/data-acquisition`)
- API Endpoint: `GET /api/v1/data/acquisition` (`api/v1/data/acquisition.ts` + `server.ts`)

## Mandatory Provenance & Quality Gate
Every real-world intake draft (`AcquisitionRecordDraft`) is validated by `validateRealWorldRecord()` for:
- `id`, `domainId` (`MD01–MD40`), `name` (formula-neutralized via `sanitizeCsvFormula`)
- `sourceRef` (reference URL or internal intake dossier)
- `dataOwner`
- `lastVerifiedDate` (required for `VERIFIED`)
- `qualityStatus` (`draft` | `needs_review` | `approved` | `rejected`)
- `publicationPermission` (`internal_only` | `public_with_attribution` | `restricted`)
- `imageRights` (mandatory whenever `hasImage === true`)
- Independent Maker-Checker `reviewerId` (`reviewerId !== submittedBy`) before transition to `VERIFIED`

## Phased Data Collection Priorities
1. **Priority 27 Industry Coverage**: All 27 commercial industry classifications are mapped directly onto existing `IND01–IND40` sectors without duplicating taxonomies.
2. **Prepared Partner Onboarding (`ROAR Coffee Roastery`)**: Retained in `INITIAL_ACQUISITION_QUEUE` (`ACQ-ROAR-001`) as `PENDING_VERIFICATION` / `restricted` pending approved packshots, specifications, and commercial pricing.
3. **Vietnam Administrative Geography Roadmap**: Currently tracks `10` area-level reference hubs (`vn-admin-roadmap-v2026.12`). Official 63-province and ward/commune codes await verified dataset import.
4. **Target Capacity Tracking (No Fabrication)**:
   - Companies (`MD04`): target `500`
   - Entrepreneurs (`MD05`): target `100`
   - Brands (`MD06`): target `200`
   - Factories (`MD08`): target `100`
   - Canonical Products (`MD13`): target `3,000`
   - Services (`MD19`): target `500`
   - Spaces (`MD21`): target `200`
   - Knowledge Articles (`MD39`): target `100`

## Classification Separation
Records are strictly bucketed as `DEMO`, `PUBLIC_REFERENCE`, `PENDING_VERIFICATION`, or `VERIFIED`. `DEMO` seed items are never counted as verified market coverage.
