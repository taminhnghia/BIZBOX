# BIZBOX 360 V9.0 — Interlink Architecture

## Purpose
The **Interlink Engine** connects canonical BIZBOX entities using explicit, typed, provenance-labeled edges so users can navigate seamlessly across **Business · People · Community** without duplicating records.

## Implementation
- Types: `src/data/bizbox360Types.ts` (`InterlinkEntityType`, `InterlinkRecord`)
- Seed links: `SEED_INTERLINKS` in `src/data/bizbox360Seed.ts` (8 linked canonical records)
- Pure query & duplicate guard: `src/lib/bizbox360Engine.ts` (`queryInterlinks`, `findDuplicateInterlink`)
- State & automatic link hooks: `src/context/Bizbox360Context.tsx` (`addInterlink` + automatic links on event registration, sponsorship pledge, and contribution pledge)
- UI Explorer: `src/modules/InterlinkExplorerView.tsx` (`/interlink`) with interactive SVG graph + list view, forward/reverse lookup, and consent/duplicate guards.

## Governance Rules
1. Every edge records `relationType`, `provenance`, and `status` (`active` / `archived`).
2. Duplicate active edges matching `(sourceType, sourceId, targetType, targetId, relationType)` are blocked by `findDuplicateInterlink`.
3. Links require explicit user consent before exposing non-public personal details.
4. No fabricated live metrics or unverified endorsements are inferred from graph adjacency.
