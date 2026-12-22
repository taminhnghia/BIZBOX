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
