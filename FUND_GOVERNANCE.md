# BIZBOX 360 V9.0 — Fund Governance (F01–F08)

## Fund Categories
`src/modules/FundCenterView.tsx` (`/fund`, `/fund/proposals`) models 8 internal allocation buckets (`F01`–`F08`) under versioned policy `SEED_FUND_POLICY` (`3%, 3%, 2%, 3%, 2%, 1%, 1%, 1%`).

## Allocation Safeguards
`computeRevenueAllocations` (`src/lib/bizbox360Engine.ts`) enforces:
1. `excludedSellerProceedsVnd`, `excludedTaxesVnd`, and `refundAdjustmentVnd` are **subtracted before** applying allocation percentages.
2. Only `eligibleNetRevenueVnd` enters fund allocation.
3. Allocation rates are clamped to `0–20%` per category.

## Maker-Checker Approval & Reconciliation
- Fund proposals require `approver !== requester` (`approveFundProposal` in `src/context/Bizbox360Context.tsx`).
- Reconciled records produce transparent audit entries in `auditEvents`.
- Support programs allow simulated applications with zero real payout.

## Commercial Gates
`LIVE_DONATIONS: false` and `LIVE_FUND_DISBURSEMENTS: false`. BIZBOX DEMO_MODE does not solicit or collect public monetary donations.

## V12.2 Extension — 4 Separate Simulated Ledgers (Phase 223)
Implemented in `src/lib/revenueFundV2Engine.ts` (`/revenue-fund`) and `public.v122_simulated_fund_ledgers`:
- **4 separate ledgers:** `operating_reserve`, `recognition_rewards`, `community_development`, `social_impact_csr`.
- **Editable allocation scenario** defaulting to illustrative `50% / 20% / 5% / 3% / 2% / 20%` (`operatingActivitiesPct`, `platformDevelopmentPct`, `reserveFundPct`, `recognitionRewardsPct`, `communityCsrPct`, `unallocatedSurplusPct`), validated to sum strictly to **100%** with exact VND reconciliation (`reconciledExact: true`).
- **Maker-Checker approval** (`approveFundLedgerEntry()` + PostgreSQL `CHECK` constraint) requires an independent checker and non-empty `evidenceRef`.
- Strictly enforces `mlmForbidden: true` and `realPayoutEnabled: false`.

