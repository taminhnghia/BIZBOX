# BIZBOX 360 V9.0 — Rewards Policy

## Scope
`src/modules/RewardsCenterView.tsx` (`/rewards`, `/rewards/catalog`) demonstrates a **non-transferable, non-monetary DEMO points ledger** with domain-separated achievement badges.

## Ledger Rules
- Implemented in `computeRewardsBalance` (`src/lib/bizbox360Engine.ts`).
- Reversed (`status === 'reversed'`) and expired positive entries (`expiresAt < todayIso`) are excluded from active balances.
- Points cannot be traded for cash, transferred between accounts, or used to purchase Trust badges or Awards.
- Achievement badges include explicit per-badge visibility toggles.

## Commercial Gate
`LIVE_REWARD_REDEMPTION` is strictly `false`. Any redemption inside the catalog is a client-side simulation logged to `bizbox_v9_360_state`.
