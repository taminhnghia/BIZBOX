# BIZBOX 360 V10.1 — Business Data Universe

The **Business Data Universe** unifies **40 interconnected master data domains (`MD01`–`MD40`)** on top of BIZBOX's existing canonical repositories. No parallel silos are created; each domain maps directly to the single source of truth used by Marketplace, Directory, Atlas, Events, Trust, Rewards, Fund, and Community Impact.

## Design Principles
1. **Single Repository & Canonical IDs**: All modules read/link via canonical slugs/IDs (including distinct `personId`s for individuals sharing identical display names).
2. **Honest Provenance & Classification**: Every record carries an explicit classification:
   - `VERIFIED` — Confirmed with independent evidence.
   - `OWNER_MANAGED` — Authored/owned directly by the BIZBOX platform or authorized owner.
   - `PUBLIC_REFERENCE` — Structured reference taxonomy or area-level public hub coordinate.
   - `PENDING_VERIFICATION` — Awaiting source/asset verification (e.g., `ROAR Coffee Roastery`).
   - `DEMO` — Clearly labeled demonstration record.
   - `ARCHIVED` — Retired or inactive record.
3. **Zero Fabricated Commercial Data**: Unpopulated real-world entity targets (Companies, Products, Services, Factories, Spaces, Geo Nodes, Knowledge Articles) are honestly reported as shortfalls in `computeUniverseInventory()`, ready for validated CSV/JSON bulk import via `/admin/data/import`.
4. **Zero-Credential DEMO_MODE**: Runs completely client-side/serverless with all 13 commercial feature flags `false`.

## Core Routes
- `/universe` — Interactive directory of `MD01`–`MD40`.
- `/industries` & `/industry/:slug[/companies|products|services|brands|supply-chain]` — Industry Atlas.
- `/brands`, `/brands/by-industry`, `/brands/by-origin`, `/brand/:slug` — Brand Encyclopedia (`/brand-center` preserved).
- `/entrepreneurs`, `/factories`, `/distribution-atlas`, `/geography`, `/templates` — Ecosystem directories & template library.
- `/insights[/industries|geography|products|supply-chains]` — Business Data Intelligence (coverage only, not national market sizing).
- `/admin/data[/import|quality|sources|review]` — Admin Data Studio.

## Key Source Modules
- `src/data/businessUniverseTypes.ts`
- `src/data/businessUniverseTaxonomies.ts`
- `src/data/businessUniverseTemplates.ts`
- `src/data/businessUniverseEntities.ts`
- `src/lib/businessUniverseEngine.ts`
