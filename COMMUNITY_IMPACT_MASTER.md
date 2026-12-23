# BIZBOX 360 V9.0 — Community Impact Master

## Overview
`src/modules/CommunityImpactView.tsx` unifies `/community`, `/impact`, `/campaigns`, `/campaign/:slug`, `/volunteer`, `/contributions`, `/impact-passport`, `/impact-awards`, `/impact-reports`, and `/csr-report`.

## Seeded Blueprints
- **30 Campaign Templates (`IMP01`–`IMP30`)**: Health (Red Day), Environment (Green Day, Clean River/Beach, Zero Waste, Recycling), Sports (Run for Good, Marathon, Pickleball, Football, Badminton, Golf), Charity, Education, Business Mentoring, Family/Culture, Mega Day, and Impact Awards.
- **2027 Community Calendar**: 12 monthly themes marked `proposed` (Jan–Dec 2027).
- **Volunteer Shifts**: Shift registration and verified hour confirmation feeding the user's Impact Passport.
- **Impact Map**: Lazy-loaded `BizboxMap` (OpenStreetMap HTTPS tiles, area-level DEMO coordinates).

## Commercial Boundary
`PUBLIC_IMPACT_RANKINGS` and `LIVE_DONATIONS` remain `false`.

## V12.2 Extension — Community & Social Impact Engine V2 (Phases 219–220)
Implemented in `src/lib/communityEventsV2Engine.ts` (`/community-events`, `GET /api/v1/events/overview`):
- **15 program types** (`vi`/`en`/`zh`/`ja`), **8 lifecycle stages** (`proposal` → `feedback`), **5 roles** (`organizer`, `sponsor`, `participant`, `volunteer`, `partner`), and **12 synthetic `DEMO` events**.
- Blood donation programs strictly enforce `medicalRecordsCollected: false` and `financialIncentiveAllowed: false` (`BLOOD_DONATION_MEDICAL_DATA_FORBIDDEN`, `BLOOD_DONATION_INCENTIVE_FORBIDDEN`).
- Outdoor running/marathon events explicitly distinguish `demo_route_not_official` vs `official_approved_route` (`OUTDOOR_ROUTE_STATUS_REQUIRED`).
- No automatic cash rewards (`autoCashRewardEnabled: false`).

