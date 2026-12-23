# BIZBOX 360 V10.0 — Ecosystem Connector Matrix

| Connector ID | Name | Category | Mode | Verified Connected | Live Sync | Direction | Required Server Env Vars | Mapping Status |
|---|---|---|---|---|---|---|---|---|
| `nexo-erp` | NEXO ERP (`nexoerp.asia`) | ERP | `mock` | `false` | `false` | bidirectional | `NEXO_ERP_API_URL`, `NEXO_ERP_CLIENT_ID`, `NEXO_ERP_WEBHOOK_SECRET` | `mock_contract_unverified` |
| `vinaoffice` | VinaOffice (`vinaoffice.asia`) | Workplace | `mock` | `false` | `false` | bidirectional | `VINAOFFICE_API_URL`, `VINAOFFICE_API_TOKEN` | `mock_contract_unverified` |
| `nestra` | NESTRA & NESTRA Pro | Property | `mock` | `false` | `false` | inbound | `NESTRA_API_URL`, `NESTRA_API_KEY` | `mock_contract_unverified` |
| `ntrip` | NTrip & NTrip Pro | Hospitality | `disabled` | `false` | `false` | inbound | `NTRIP_API_URL`, `NTRIP_PARTNER_KEY` | `pending_api_docs` |
| `nexo-one` | NEXO One Partner Network | Partner Network | `mock` | `false` | `false` | bidirectional | `NEXO_ONE_API_URL`, `NEXO_ONE_WEBHOOK_SECRET` | `mock_contract_unverified` |
| `roar-coffee` | ROAR Coffee Roastery | Supply | `disabled` | `false` | `false` | inbound | `ROAR_COFFEE_API_URL` | `brand_assets_pending` |
| `vietsource` | VietSource | Sourcing | `mock` | `false` | `false` | inbound | `VIETSOURCE_API_URL`, `VIETSOURCE_TOKEN` | `mock_contract_unverified` |
| `viecai` | ViecAI | Recruitment | `disabled` | `false` | `false` | outbound | `VIECAI_API_URL`, `VIECAI_KEY` | `pending_api_docs` |
| `socivi` | SOCIVI | Media | `mock` | `false` | `false` | outbound | `SOCIVI_API_URL`, `SOCIVI_TOKEN` | `mock_contract_unverified` |

No live credentials, SSO, webhook secrets, or brand-approved ROAR Coffee media assets are active in this build.

## V12.2 Optional Pro Connector Extensions (`OPTIONAL_PRO_CONNECTOR_EXTENSIONS`, Total 11 Contracts)
Preserves `ECOSYSTEM_CONNECTORS.length === 9` for backward compatibility while exposing 2 additional `disabled` draft contracts via `ALL_ECOSYSTEM_CONNECTOR_CONTRACTS` and `GET /api/v1/integrations/contracts` (`totalConnectorsCount: 11`):

| Connector ID | Name | Version | Mode | Verified Connected | Live Sync | Required Server Env Vars |
|---|---|---|---|---|---|---|
| `nestra-pro` | NESTRA Pro | `v2.0.0-draft` | `disabled` | `false` | `false` | `NESTRA_PRO_API_URL`, `NESTRA_PRO_API_KEY`, `NESTRA_PRO_WEBHOOK_SECRET` |
| `ntrip-pro` | NTrip Pro | `v2.0.0-draft` | `disabled` | `false` | `false` | `NTRIP_PRO_API_URL`, `NTRIP_PRO_API_KEY`, `NTRIP_PRO_WEBHOOK_SECRET` |

## Webhook Security (`api/_shared/webhookSecurity.ts`)
- HMAC-SHA256 verification using `crypto.timingSafeEqual` over `${timestampSec}.${rawBody}`.
- Timestamp replay skew window: `±300s` default.
- Secrets must come exclusively from server-side `process.env` (minimum 16 characters; fails closed with `WEBHOOK_SECRET_NOT_CONFIGURED`).

