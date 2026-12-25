# Korean Localization Guide (`ko` / `ko-KR`) — BIZBOX 360 V13.0

## Locale Configuration
- **Language Code:** `ko`
- **BCP-47 Tag:** `ko-KR`
- **OpenGraph Locale:** `ko_KR`
- **Selector Label:** `🇰🇷 한국어`
- **Default Country:** `KR`
- **Default Timezone:** `Asia/Seoul`
- **Font Stack:** `"Noto Sans KR"` loaded in `index.html` and prioritized in `src/index.css` for crisp Hangul rendering.

## Tone & Terminology Standards
- Use polite, natural B2B Korean (**해요체 / 합니다체**) consistent with enterprise SaaS and trade platforms in South Korea.
- Avoid literal word-for-word Vietnamese/English translations. Prefer natural business nouns:
  - Marketplace: `마켓플레이스`
  - Business Directory: `기업 디렉터리`
  - Supplier / Manufacturer / Distributor: `공급업체` / `제조업체` / `유통업체`
  - RFQ / Quotation: `견적 요청` / `견적서`
  - Purchase Order: `발주서`
  - Minimum Order Quantity: `최소 주문 수량`
  - Total Landed Cost: `총 도착 비용`
  - Vietnam–Korea Business Connect: `베트남–한국 비즈니스 연결`
  - Demo Mode: `체험 모드`
  - Pending Verification: `검증 대기`
  - Insufficient Evidence: `증빙 부족`

## Unicode & Search Rules
- Hangul queries (`의자`, `한빛`, `사무실`, `견적`) are normalized in **NFC** inside `src/lib/search.ts` so syllables and jamo are never stripped by diacritic-folding regexes.
- Cross-language synonym groups map Korean terms to Vietnamese, English, Chinese, and Japanese catalog records automatically.

## Validation & Formatting Helpers (`src/lib/intlFormat.ts`)
- **Phone numbers:** Accepts international format including `+82 10-1234-5678`.
- **Postal codes:** Validates 5-digit South Korean postal codes (e.g., `06236`).
- **Business Registration Number (BRN):** Validates `XXX-XX-XXXXX` format (10 digits).
- **Addresses:** `formatKoreanAddress` formats province/city/street/postal code cleanly.
- **Sorting:** `sortLocalizedStrings(items, 'ko')` uses `Intl.Collator('ko-KR')` for proper Hangul 가나다 order.
- **Currency:** Formats `KRW` with zero decimals (`₩1,000,000`). Never auto-converts `VND` prices to `KRW` without an explicit verified rate source.

## Pre-Production Editorial Review
All Korean copy in V13.0 was authored for enterprise B2B clarity and structural parity. Before commercial launch in South Korea, have a native Korean B2B editor review legal terms, privacy notices, and bilateral inquiry templates.
