# BIZBOX V4.0 — Image Rights & Asset Governance Policy

1. **No Unlicensed Hotlinking**: External third-party image URLs from search engines, competitor marketplaces, or unverified CDNs are prohibited.
2. **Illustrative Disclosure**: Synthetic or AI-generated imagery used in `DEMO_MODE` must be accompanied by visible illustrative labeling (`Ảnh minh họa DEMO`) and must never represent an actual verified merchant storefront, real building facade, or commercial certification.
3. **Brand Asset Onboarding**: Before replacing a prepared partner slot (such as `ROAR Coffee Roastery`) with official visuals, the partner must submit written usage rights covering logo, product packshots, and wholesale specification sheets.
4. **Resilience Fallback**: Every `<img>` renders through `SafeImage.tsx` with `referrerPolicy="no-referrer"`, descriptive `alt` text, and a styled fallback box preventing broken-image frames.
