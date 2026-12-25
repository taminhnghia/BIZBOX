# BIZBOX 360 V13.0 — International Business Ecosystem

One unified B2B marketplace, business directory, Vietnam–Korea Business Connect hub, office & equipment space engine, trust verification layer, and procurement workspace — built incrementally from V1 through **V13.0.0**.

## Languages Supported (Pure Native Standard)
- 🇻🇳 **Tiếng Việt** (`vi` / `vi-VN`) — Default
- 🇬🇧 **English** (`en` / `en-US`)
- 🇨🇳 **简体中文** (`zh` / `zh-CN`)
- 🇯🇵 **日本語** (`ja` / `ja-JP`)
- 🇰🇷 **한국어** (`ko` / `ko-KR`)

Locale-prefixed routes (`/vi/`, `/en/`, `/zh/`, `/ja/`, `/ko/`) and unprefixed routes are both supported. Display currency (`VND`, `USD`, `CNY`, `JPY`, `KRW`), country, and timezone are strictly separated from transaction currency (`VND`). No fabricated exchange rates are used.

## Key V13.0 Features
- **Centralized i18n Engine** (`src/lib/i18nEngine.ts`): 23 namespaces × 187 keys × 5 languages (100% parity, verified via `GET /api/v1/i18n/parity`).
- **Vietnam–Korea Business Connect & Global Business Directory** (`/vn-korea`, `/global-directory`): Extensible corridor architecture (`VN-KR` active demo; `VN-JP`, `VN-CN`, `VN-US` extensible), Hangul/CJK filters, bilingual inquiry preview with consent & confirmation gate, and `GET /api/v1/international/vn-korea`.
- **Multilingual Unicode Search** (`src/lib/search.ts`): NFC-preserving Hangul/CJK search, Vietnamese accent folding, and 12 cross-language synonym groups.
- **Multilingual Business Assistant** (`/ai`): Supports `translate_inquiry`, `summarize_report`, RFQ drafting, list extraction, and office cost checks across 5 languages with deterministic fallback in `DEMO_MODE`.
- **International SEO**: Dynamic `<html lang>`, `og:locale`, `canonical`, 5-language `hreflang`, `WebApplication` JSON-LD, `public/sitemap.xml`, `public/robots.txt`, and safe `noindex` defaults on private/demo routes.
- **Security & Honesty Safeguards**: Zero-credential `DEMO_MODE`, fail-closed APIs outside `DEMO_MODE`, all 13 commercial feature flags `false`, `ROAR Coffee Roastery` preserved as `PENDING_VERIFICATION` / `insufficient_evidence`, `xlsx@0.18.5` removed, and 0 `bun audit` vulnerabilities.

## Quick Verification Commands
```bash
npm run lint    # tsc --noEmit (0 errors)
npm test        # 82 unit & regression tests
npm run build   # Vite production bundle
npm run smoke   # 127 API & SPA route smoke checks against port 3000
npm run e2e     # Playwright multi-locale/viewport check (HTTP fallback if browser absent)
bun audit       # Dependency security audit (0 vulnerabilities)
```

## Documentation Index
- `V13_0_RELEASE_NOTES.md`
- `V13_0_TEST_REPORT.md`
- `INTERNATIONALIZATION_ARCHITECTURE.md`
- `LANGUAGE_COVERAGE_REPORT.md`
- `KOREAN_LOCALIZATION_GUIDE.md`
- `BUSINESS_TERMINOLOGY_GLOSSARY.md`
- `INTERNATIONAL_SEO_GUIDE.md`
- `PRODUCTION_READINESS_CHECKLIST.md`
- `VERCEL_DEPLOYMENT_GUIDE.md`
- `supabase/migrations/20261224_v13_0_international_ecosystem.sql`
