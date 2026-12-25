# BIZBOX 360 V13.0.0 — Release Notes

**Release Date:** 2026-12-24  
**Baseline:** V12.2.0 → **V13.0.0**  
**Default Language:** Vietnamese (`vi` / `vi-VN`)  
**Supported Languages:** `vi` (`vi-VN`), `en` (`en-US`), `zh` (`zh-CN`), `ja` (`ja-JP`), `ko` (`ko-KR`)

## Summary of Changes

BIZBOX 360 V13.0 upgrades the existing platform into an **International Business Ecosystem** without rebuilding from scratch or removing V1–V12.2 functionality.

### Key Highlights
- **Global 5-Language Engine (`src/lib/i18nEngine.ts`)**: 23 typed namespaces with verified 100% key parity (187 keys × 5 languages = 935 entries, zero missing or empty keys), safe `mapApiError` translation, and locale-prefix URL helpers (`/vi/`, `/en/`, `/zh/`, `/ja/`, `/ko/`).
- **Pure Native Language Policy & Korean Localization**: Complete `ko` (`ko-KR`) dictionary added across core UI, V12.2 domain dictionaries, navigation, footer, AI assistant, and 11 Super ID onboarding account types. Vietnamese labels refined for natural native tone.
- **International Formatting (`src/lib/intlFormat.ts`)**: Strict separation between display language, country, display currency (`VND`, `USD`, `CNY`, `JPY`, `KRW`), and timezone. Never alters actual transaction currency (`VND`) and never fabricates exchange rates (`convertWithVerifiedRate` returns `null` without a verified rate source matching `baseCurrency`).
- **Vietnam–Korea Business Connect & Global Business Directory (`src/lib/vnKoreaConnectEngine.ts`, `src/modules/InternationalConnectView.tsx`)**: Active `VN-KR` corridor and extensible `VN-JP`, `VN-CN`, `VN-US` slots, Hangul/CJK filtering, bilateral events, and bilingual inquiry preview with consent and confirmation gate. `ROAR Coffee Roastery` remains strictly `insufficient_evidence` / `PENDING_VERIFICATION`.
- **Multilingual Unicode Search (`src/lib/search.ts`)**: Preserves Hangul and CJK characters in NFC while folding Vietnamese diacritics, adds 12 cross-language synonym groups, and localizes `typeLabel` across all 5 languages.
- **Multilingual Business Assistant (`src/lib/ai.ts`, `api/_shared/aiService.ts`, `src/modules/AiHubView.tsx`)**: Adds `locale`, `targetLocale`, `translate_inquiry`, and `summarize_report` tasks with deterministic 5-language fallback and human confirmation gate.
- **International SEO & Typography**: `Noto Sans KR`, `Noto Sans JP`, and `Noto Sans SC` font stacks; dynamic `<html lang>`, `og:locale`, `canonical`, and 5-language `hreflang` alternates; `public/sitemap.xml`, `public/robots.txt`, and `noindex` on private/admin/demo routes.
- **Backend & Database Migration**: Version bumped to `13.0.0`, added `GET /api/v1/i18n/parity` and `GET /api/v1/international/vn-korea` (fail-closed outside `DEMO_MODE`), and additive reversible SQL migration `supabase/migrations/20261224_v13_0_international_ecosystem.sql` with RLS.

## Safety & Integrity Guarantees
- All 13 commercial feature flags remain `false` by default.
- Zero real payments, escrow, payouts, or live FX conversions enabled.
- `xlsx@0.18.5` remains removed; zero dependency vulnerabilities (`bun audit`: 0 issues across 298 packages).
- `ROAR Coffee Roastery` preserved as `PENDING_VERIFICATION` / `insufficient_evidence` with zero fabricated certifications.
