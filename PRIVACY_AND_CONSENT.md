# BIZBOX 360 V9.0 — Privacy & Consent

## Core Rules
1. **Blood Donation & Medical Privacy**: Red Day events strictly forbid storing blood types, medical screening results, donor health questionnaires, or attaching financial incentives to blood donation.
2. **Consent-Guarded Interlinks**: Linking entities in the Interlink Explorer respects explicit consent and public visibility flags.
3. **Personal Phone/Contact Privacy**: vCard exports honor `sharePhonePublic` before writing phone numbers.
4. **Achievement Visibility**: Members toggle public visibility per badge in Rewards Center.
5. **Local Demo Storage**: All V9 state lives in browser `localStorage` under `bizbox_v9_360_state` (`schemaVersion: 9`) with quota-error fallback warnings and one-click reset in Admin Control Tower.
6. **Zero Telemetry / Demo Indexing Guard**: `noindex, nofollow` remains active for DEMO deployment.
