# BIZBOX 360 V9.0 — Trust Methodology

## Indices
The Trust Center (`src/modules/TrustCenterView.tsx`, `/trust` & `/trust/appeals`) implements four domain-separated indicators:
- **BTI** (Business Trust Index, `0–100`)
- **ETI** (Ecosystem / Engagement Trust Index, `0–100`)
- **CTI** (Community Trust Index, `0–100`)
- **SII** (Optional Social Impact Index, `0–1000` reference scale)

## Deterministic Calculation Rules
Implemented in `src/lib/bizbox360Engine.ts`:
- `computeTrustScore(indicators, minSampleSize)`: Returns `score: null` and `confidence: 'insufficient_evidence'` whenever total evidence count is below `minSampleSize`.
- `computeSocialImpactIndex(parts)`: Sums six clamped dimensions — Time Effort (200), Consistency (150), Outcomes (250), Mobilization (150), Innovation (100), Transparency (150). Zero evidence yields `score: null`. Monetary size never dominates, and blood donation / medical participation are excluded.
- Paid plans, ad spend, and sponsorships **never** raise Trust scores.

## Honest Seed Status
`ROAR Coffee Roastery` (`trust-bti-roar`) is seeded with `score: null` and `confidence: 'insufficient_evidence'`, matching its `awaiting_approved_assets` directory status.

## Appeals Workflow
Users and companies can submit and review Trust Appeals (`/trust/appeals`) with full audit trail entries stored in `bizbox_v9_360_state`.

## V12.2 Extension — Business Trust 2.0 (Phases 216–218)
Implemented in `src/lib/trustV2Engine.ts` (`/trust-v2`, `GET /api/v1/trust/overview`, calculation version `2026.12.trust-v2`):
- **10 evidence-based dimensions** separated into commercial reliability (9 dimensions) and verified community contribution (`community_contribution`).
- **Separate profiles** for `business` vs consenting `representative` (`consentGranted: true`).
- Every profile outputs `evidenceCoveragePct`, `confidenceLevel` (`high` | `medium` | `low` | `insufficient`), `calculationVersion`, `lastUpdated`, and `paidBoostApplied: false`.
- Insufficient evidence strictly returns `score: null` (`ROAR Coffee Roastery` remains `null` / `insufficient`).
- **Verified reviews** require `transactionRef`, block duplicates (`DUPLICATE_REVIEW_BLOCKED`), require `conflictNote` when `conflictOfInterest: true`, and enforce Maker-Checker moderation on appeals (`SELF_MODERATION_BLOCKED`, `EVIDENCE_REQUIRED_FOR_CORRECTION`).
- No sensitive personal or financial data is exposed publicly.

