# BIZBOX NEXO Ecosystem Integration Readiness Report

- **Integration Flag State**: `LIVE_NEXO_WEBSITE_SYNC = false` (ALL 19/19 commercial flags locked `false`)
- **Cross-Domain Token Sharing**: `false` (strictly prohibited)
- **Live Sync Enabled**: `false` (consent & contract registry only; zero fake `connected` states)

## Shared Public vs. Excluded Private Boundary
- **Allowed public metadata (with explicit org consent)**: Display name, slug, public tagline, verified badge, storefront link, approved product catalog (`ROAR_PRODUCT_MASTER.json`).
- **Strictly excluded from sync**: KYC documents, tax certificates, bank accounts, private CRM notes, raw user tokens, audit logs, internal pricing margins.

## Ecosystem Connectors & Contract Readiness (`ECOSYSTEM_CONNECTORS = 9`)
| Connector | Contract State | Live Sync | Reusable ROAR Export Adapter |
| --- | --- | :---: | --- |
| `nexo-one` | `not_configured` | `false` | Compatible with `ROAR_PRODUCT_MASTER.json` & `ROAR_BRAND_PROFILE.json` |
| `nexo-erp` | `not_configured` | `false` | Compatible with 96 parent / 279 variant SKUs & GS1 EAN-13 (`893531280`) |
| `vinaoffice` | `not_configured` | `false` | Ready for verified enterprise metadata once owner signs off |
| `socivi` | `not_configured` | `false` | Ready for public brand showroom once approved |
| Other 5 ecosystem connectors | `disabled` / `not_configured` | `false` | Pending owner-authorized webhooks & HMAC secrets |

## Next Steps Before Enabling Live Sync
1. TIM confirms real Production `org_id` mapping for AG and ROAR Coffee.
2. Separate HMAC webhook secrets configured server-side in Vercel/Supabase (never in client code).
3. Explicit owner approval required before changing `LIVE_NEXO_WEBSITE_SYNC` from `false`.
