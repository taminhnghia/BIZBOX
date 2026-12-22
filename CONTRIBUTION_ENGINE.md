# BIZBOX 360 V9.0 — Contribution Engine (CON01–CON15)

## 15 Contribution Types
Defined in `CONTRIBUTION_TYPES` (`src/data/bizbox360Seed.ts`):
- `CON01`: Financial contribution (simulated only in DEMO_MODE)
- `CON02`–`CON15`: Product, Service, Venue, Equipment, Volunteer time, Professional expertise, Media support, Sponsor introduction, Event organization, Logistics support, Technology support, Training support, Employee participation, Community initiatives.

## Duplicate Prevention & Verification
- `findDuplicateContribution` blocks duplicate non-cancelled entries sharing `(campaignId, contributorId, code, normalized description)`.
- Contributions progress through explicit verification statuses via `advanceContributionStatus`, recording `evidenceRef` and `verifiedAt`.
- Creating a contribution pledge automatically creates a matching record in the **Interlink Engine**.
