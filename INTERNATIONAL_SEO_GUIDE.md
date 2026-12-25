# International SEO Guide — BIZBOX 360 V13.0

## URL Strategy & Backward Compatibility
BIZBOX 360 V13.0 supports optional locale-prefixed URLs while keeping all unprefixed routes working identically:
- `/` (default `vi` or persisted preference)
- `/vi/`, `/en/`, `/zh/`, `/ja/`, `/ko/`
- `/vi/vn-korea`, `/en/vn-korea`, `/zh/vn-korea`, `/ja/vn-korea`, `/ko/vn-korea`
- `/vi/global-directory`, `/en/global-directory`, `/zh/global-directory`, `/ja/global-directory`, `/ko/global-directory`

## Metadata Sync (`src/lib/router.ts`)
On every navigation and locale change, `applyDocumentMetadata(route, locale)` dynamically updates:
- `<html lang="...">` using full BCP-47 tags (`vi-VN`, `en-US`, `zh-CN`, `ja-JP`, `ko-KR`)
- `<title>`, `<meta name="description">`, `og:title`, `og:description`, `twitter:title`, `twitter:description`
- `<meta property="og:locale">` (`vi_VN`, `en_US`, `zh_CN`, `ja_JP`, `ko_KR`)
- `<link rel="canonical">`
- `<link rel="alternate" hreflang="...">` for `vi`, `en`, `zh`, `ja`, `ko`, and `x-default` (`vi`)

## Crawling & Indexing Controls
- **`index.html`**: Includes `WebApplication` JSON-LD with `"inLanguage": ["vi-VN", "en-US", "zh-CN", "ja-JP", "ko-KR"]`, OpenGraph/Twitter tags, and multilingual font preconnects.
- **`public/sitemap.xml`**: Lists only public indexable routes (`/`, `/vn-korea`, `/global-directory`) with full 5-language `hreflang` + `x-default` annotations.
- **`public/robots.txt`**: Allows `/vi/`, `/en/`, `/zh/`, `/ja/`, `/ko/` while disallowing `/admin`, `/account`, `/governance`, `/readiness`, and `/api/`.
- **Safe Default (`noindex`)**: Client routes remain `noindex, nofollow` unless `VITE_PUBLIC_INDEXING_ENABLED="true"` **and** the route is not in `PRIVATE_NOINDEX_ROUTES`. This prevents indexing staging or demo environments prematurely.

## Production Launch SEO Checklist
1. Confirm custom production domain and update canonical host in `public/sitemap.xml` if different from `https://bizbox-nine.vercel.app`.
2. Set `VITE_PUBLIC_INDEXING_ENABLED="true"` only on verified production deployment.
3. Submit `/sitemap.xml` to Google Search Console and Naver Search Advisor (for `ko-KR` indexing).
4. Add server-side prerendering/edge metadata injection if full social-card preview crawling per deep route is required without JS execution.
