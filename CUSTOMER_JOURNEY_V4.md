# BIZBOX V4.0 — Customer Journeys & 6 Primary Actions

## Primary Homepage Actions
1. **Mua ngay (`/shopping`)**: Browse canonical products, compare offers by Landed Cost, add to org-isolated cart.
2. **Gửi báo giá RFQ (`/rfq` & `/one-request`)**: Convert natural-language requirements into structured multi-category sub-requests or submit sealed RFQs.
3. **Đặt dịch vụ VP (`/services`)**: 21 service categories, 9 pricing modes, scheduling and acceptance.
4. **Thuê thiết bị (`/rental`)**: Photocopiers, laptops, projectors, event AC with date-overlap validation.
5. **Tìm văn phòng (`/near-me` & `/space`)**: Street map search, radius filter, Total Occupancy Cost calculator separating refundable deposits.
6. **Setup văn phòng (`/setup`)**: Turnkey templates for 10–200 staff with itemized budgets.

## Universal Search Entry Points (`NavigationShell.tsx`)
- **Text Search**: Vietnamese accent-insensitive autocomplete across 9 entity types (`src/lib/search.ts`).
- **Voice Search**: Browser Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`) with graceful unsupported-browser notification.
- **Image Search (Local Heuristic DEMO)**: Reads selected local image filename/metadata entirely client-side (5 MB cap, zero server upload) and suggests matching catalog items. Clearly labeled as heuristic demo search, not commercial computer vision.
