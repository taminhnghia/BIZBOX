# BIZBOX 360 — Office & Space Engine (Phases 211–215)

**Route:** `/office-space`  
**API:** `GET /api/v1/office/overview`  
**Engine:** `src/lib/officeSpaceEngine.ts`  
**UI:** `src/modules/OfficeSpaceEngineView.tsx`  
**SQL Migration Table:** `public.v122_space_bookings`

## 14 Supported Commercial Categories
1. `traditional_office` — Traditional Office
2. `serviced_office` — Serviced Office
3. `coworking_space` — Coworking Space
4. `virtual_office` — Virtual Office
5. `meeting_room` — Meeting Room
6. `training_room` — Training Room
7. `conference_venue` — Conference & Event Venue
8. `showroom` — Showroom
9. `warehouse` — Warehouse
10. `distribution_center` — Distribution Center
11. `factory_industrial` — Factory & Industrial Space
12. `commercial_premises` — Commercial Premises
13. `office_equipment_rental` — Office Equipment Rental
14. `furniture_event_rental` — Furniture & Event Equipment Rental

## 12-Stage Rental Workflow
`search` → `compare` → `availability_check` → `viewing_requested` → `quotation_received` → `negotiation` → `reserved` → `contracted` → `handover` → `service_management` → `renewal` → `review`

Transitions are validated by `ALLOWED_RENTAL_TRANSITIONS` inside `transitionRentalStage()`. Moving into `reserved` checks active date/time overlaps.

## Pricing & Charges Model
Supports `hourly`, `daily`, `monthly`, and `yearly` pricing via `calculateRentalEstimate()`, adding configurable:
- `depositMonths` (20% short-term deposit estimate for hourly/daily bookings)
- `serviceFeeVnd`, `internetFeeVnd`, `otherFeeVnd`
- `electricityRateVnd`, `waterRateVnd`, `parkingMotorbikeVnd`, `parkingCarVnd`

## Double-Booking Prevention & Governance
- Application guard: `hasBookingOverlap()` and `createSpaceBookingAtomic()` return `DOUBLE_BOOKING_CONFLICT` when overlapping active bookings (`reserved`, `contracted`, `handover`, `service_management`, `renewal`) exist for the same `spaceId`.
- Database guard: `EXCLUDE USING gist (space_id WITH =, during WITH &&)` in `20261225_bizbox_v12_2_ecosystem.sql`.
- Role views: Landlord, Operator, Tenant, and Broker dashboards.
- Broker governance: attribution status (`none` | `attributed` | `approved` | `disputed`), Maker-Checker approval (`approveBrokerCommission()` blocks self-approval by broker or requester), and dispute flagging.

## Safety & External Connector Boundaries
- `paymentEnabled: false` and `payoutEnabled: false` across all `DEMO` bookings.
- Sandbox contract references for **NESTRA**, **NESTRA Pro**, **NTrip**, and **NTrip Pro** remain `verifiedConnected: false` / `externalConnected: false`.
