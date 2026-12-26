# BIZBOX 360 V15.0 — Feature Matrix

| Pillar | Name | Primary Route | Implementation Status | External Service Required |
| --- | --- | --- | --- | --- |
| P01 | BIZBOX Market | `/shopping` | Active (DEMO) | Supabase + PayOS for live orders |
| P02 | BIZBOX Mall | `/mall` | Active (DEMO) | Evidence review before verification |
| P03 | BIZBOX Factory | `/factory` | Active (DEMO) | Supabase for live MOQ orders |
| P04 | BIZBOX Atlas | `/atlas` | Active (DEMO) | Optional Map provider key |
| P05 | BIZBOX Directory | `/directory` | Active (DEMO) | Supabase for persistent profiles |
| P06 | BIZBOX Connect | `/network-growth` | Active (DEMO) | Supabase Auth for user graphs |
| P07 | BIZBOX Trade | `/commerce` | Active (DEMO) | Supabase + Email for live RFQs |
| P08 | BIZBOX Office | `/office-space` | Active (DEMO) | Supabase for atomic DB bookings |
| P09 | BIZBOX Services | `/services` | Active (DEMO) | Supabase for live bookings |
| P10 | BIZBOX Trust | `/trust-v2` | Active (DEMO) | Admin evidence storage |
| P11 | BIZBOX Community | `/community-events` | Active (DEMO) | Supabase for live RSVPs |
| P12 | BIZBOX Events | `/events` | Active (DEMO) | PayOS only if paid tickets enabled |
| P13 | BIZBOX Rewards | `/rewards` | Active (DEMO, non-MLM) | Supabase ledger |
| P14 | BIZBOX Finance | `/revenue-fund` | Pending service config | PayOS + accounting review |
| P15 | BIZBOX Intelligence | `/insights` | Active (DEMO) | Live DB queries in prod |
| P16 | BIZBOX AI | `/ai` | Pending service config | `GEMINI_API_KEY` + `AI_ENABLED=true` |
| P17 | BIZBOX Tools | `/tools` | Active (60 real tools) | Optional Supabase for cloud history |
| P18 | BIZBOX Global | `/vn-korea` | Active (DEMO) | None for directory browsing |

## Key Governance Status
- **13 commercial feature flags:** Locked `false` in `DEMO_MODE`.
- **ROAR Coffee Roastery:** Strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`.
- **30 Admin Modules (`ADM01`–`ADM30`):** Accessible via `/admin-center`.
