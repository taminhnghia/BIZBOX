# BIZBOX V7.0 — Referral Engine & Non-MLM Compensation Policy

## Dual-Mode Model
- **Relationship Referral** (`relationship`): Zero commission, community goodwill, tracks consent and meeting/deal progression.
- **Commercial Referral** (`commercial`): Single-tier direct fee attached to a verified transaction value.

## Mandatory Safeguards
- **Consent first**: Referrals cannot be submitted unless `consentConfirmed === true`.
- **Duplicate protection**: `detectDuplicateReferral()` blocks duplicate active referrals for the same prospect label and receiving company.
- **Single-tier only (`isMlmAllowed: false`)**: No multi-level recruitment payouts or downline bonuses exist in code or policy.
- **Refund/clawback adjustments**: `calculateReferralSettlement()` deducts `refundAdjustmentVnd` before applying commission rate, cap, and platform service fee.
- **DEMO_MODE boundary**: No real payments, escrow, or payouts execute. Commercial activation requires formal legal/compliance review.
