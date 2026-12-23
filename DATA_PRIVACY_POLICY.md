# BIZBOX 360 V10.1 — Data Privacy Policy (PDPL Alignment)

1. **Voluntary Consent for Entrepreneurs (`MD05`)**: Profiles in `/entrepreneurs` are strictly voluntary and consent-gated. Bulk import rejects any `MD05` row lacking `consent_confirmed=true`.
2. **Minimal Public Disclosure**: Private contact details (phone numbers, personal emails) are never exposed by default; vCard exports respect `sharePhonePublic`.
3. **No Medical Records**: Community Impact and event templates (`EC031`–`EC100`, `IMP01`–`IMP30`) strictly exclude medical, blood-type, or health screening records.
4. **Visibility & Consent in Interlink (`MD40`)**: `canViewInterlink()` enforces `public`, `members`, and `private` scoping and blocks public display when `consent === false`.
5. **Client-Side DEMO Isolation**: In `DEMO_MODE`, user/org data stays in browser `localStorage` isolated by active organization ID. No real personal data is transmitted to external payment, analytics, or AI providers.
6. **Search Engine Protection**: `noindex, nofollow` remains active whenever `VITE_PUBLIC_INDEXING_ENABLED` is not `'true'`.
