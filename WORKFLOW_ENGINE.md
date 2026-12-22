# BIZBOX 360 V10.0 — Unified Workflow Engine

Implemented in `src/lib/workflowEngine.ts`.

## 13 Supported Workflows
1. `company_onboarding` — evidence required on approve
2. `supplier_approval` — evidence required on approve
3. `rfq`
4. `purchase_approval` — evidence required + **maker-checker self-approval blocked**
5. `referral` — single-tier, non-MLM, evidence required
6. `service_booking`
7. `office_rental`
8. `project_execution` — evidence required
9. `event_registration`
10. `sponsorship` — evidence required
11. `contribution` (`CON01`–`CON15`) — evidence required
12. `trust_appeal` — evidence required
13. `fund_proposal` (`F01`–`F08`) — evidence required + **maker-checker self-approval blocked**

## Enforcement Guarantees
- Explicit transition graph (`draft` → `submitted` → `in_review` / `approved` / `rejected` → `executing` → `completed`; `reopened` only from workflow-allowed states).
- Unauthorized approver roles are rejected unless listed in `authorizedApproverRoles` (or `platform_admin`).
- Every successful transition appends an auditable `WorkflowHistoryEntry` (`at`, `actor`, `role`, `from`, `to`, `evidenceRef`, `note`).
- Note: In `DEMO_MODE`, role enforcement operates client-side for workflow demonstration; production must enforce identically server-side with authenticated JWT sessions.
