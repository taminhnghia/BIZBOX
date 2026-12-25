# Internationalization Architecture — BIZBOX 360 V13.0

## Overview

BIZBOX 360 V13.0 uses a centralized, type-safe internationalization architecture supporting five native languages:

| Code | BCP-47 | OpenGraph Locale | Native Label | Default Country | Default Timezone |
| --- | --- | --- | --- | --- | --- |
| `vi` | `vi-VN` | `vi_VN` | Tiếng Việt | `VN` | `Asia/Ho_Chi_Minh` |
| `en` | `en-US` | `en_US` | English | `US` | `UTC` |
| `zh` | `zh-CN` | `zh_CN` | 简体中文 | `CN` | `Asia/Shanghai` |
| `ja` | `ja-JP` | `ja_JP` | 日本語 | `JP` | `Asia/Tokyo` |
| `ko` | `ko-KR` | `ko_KR` | 한국어 | `KR` | `Asia/Seoul` |

Vietnamese (`vi`) remains the default language when no valid URL prefix or persisted preference exists.

## Key Modules
- **`src/lib/i18nEngine.ts`**: Single source of truth for `SUPPORTED_LOCALES`, `LOCALE_METADATA`, 23 typed namespaces (`I18N_MESSAGES`), `tNs`, `tKey`, `mapApiError`, `validateTranslationParity`, and locale-prefix URL utilities.
- **`src/lib/i18n.ts` & `src/lib/v122I18n.ts`**: Legacy and domain-level dictionaries upgraded with pure Vietnamese copy and complete Korean (`ko`) support.
- **`src/lib/intlFormat.ts`**: Separates language (`locale`), `countryCode`, `displayCurrency` (`VND`/`USD`/`CNY`/`JPY`/`KRW`), and `timeZone`. Uses standard `Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`, and `Intl.Collator`. Transaction settlement currency stays `VND` unless explicitly backed by a verified rate source.
- **`src/context/AppContext.tsx`**: Resolves initial locale in priority order: (1) valid URL locale prefix (`/ko/...`), (2) persisted `dbAdapter` preference, (3) `'vi'`. Syncs `document.documentElement.lang`, `dir`, `<title>`, `og:locale`, `canonical`, and `hreflang` on every route or locale change.
- **`src/lib/search.ts`**: NFC-preserving Unicode normalization so Hangul and CJK scripts are never stripped during accent-folding of Latin/Vietnamese queries.

## Persistence Schema
- Client-side `DEMO_MODE`: persisted via `dbAdapter` (`locale`, `displayCurrency`, `countryCode`, `timeZone`).
- Connected database schema: `public.user_locale_preferences` defined in `supabase/migrations/20261224_v13_0_international_ecosystem.sql` with row-level security (`auth.uid() = user_id`).

## API Error Hygiene
Backend endpoints return machine-readable error codes. UI clients map errors via `mapApiError(code, locale)` so users always receive natural localized guidance without internal codes or stack traces.
