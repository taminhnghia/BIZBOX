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
