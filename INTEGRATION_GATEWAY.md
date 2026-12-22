# BIZBOX 360 V10.0 — Integration Gateway

Implemented in `src/lib/integrationGateway.ts` and exposed at `/integrations`.

## Adapter Modes
- `mock` (`MockAdapter`): Returns honest contract test simulation (`verifiedConnected: false`, `simulated: true`).
- `disabled` (`DisabledAdapter`): Blocks sync and lists required server environment variables.
- `connected`: Reserved for future verified production connectors with server-side credentials and webhook verification.

## Safety Policies
- Zero hardcoded API keys or client-side secret inputs.
- Retry policy metadata (`maxRetries`, `backoffMs`) and conflict resolution strategies (`source_wins_manual_review`, `bizbox_wins`, `timestamp_lww`) are declared per connector.
- Idempotency keys are required on every `simulateSync(idempotencyKey)` call.
- All 9 connectors strictly report `verifiedConnected: false` and `liveSyncEnabled: false` in `DEMO_MODE`.
