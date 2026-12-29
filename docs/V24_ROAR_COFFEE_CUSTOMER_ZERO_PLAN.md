# BIZBOX 360 V24.0 — ROAR Coffee Customer Zero Acceptance Plan

- **Isolation rule:** Every step uses isolated test/sandbox records (`DEMO_MODE` or dedicated test email). Never overwrite or falsely verify the real ROAR Coffee profile in Production.

| Step | Route | Acceptance Criteria |
| --- | --- | --- |
| RC-01 | `/onboarding/food-beverage-supplier` | Create OB12 draft/submission with tax ID duplicate check and `self_declared` provenance. |
| RC-02 | `/company/roar-coffee-roastery` | Showroom renders honestly with unverified status (`PENDING_VERIFICATION` / `DEMO_ONLY`). |
| RC-03 | `/seller` | Manage coffee catalog SKUs, MOQ rules, and tiered B2B pricing in sandbox. |
| RC-04 | `/rfq` & `/business-hub` | Receive RFQ, compute multi-line landed cost (`subtotal + tax + shipping - discount`), verify validity window. |
| RC-05 | `/contact-spheres` | Pair test fixture with complementary office stationery/equipment partners; zero live commission payout. |
| RC-06 | `/admin-center` | Verify non-admin and AAL1 requests return HTTP 403 and self-approval is blocked. |
