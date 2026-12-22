# BIZBOX V4.0 — Design System Specification

## Brand Palette (Strict Flat Surfaces — Zero Gradients)
- **Primary Blue**: `#155EEF` (hover `#104BC4`)
- **Accent Orange**: `#FF7500` (hover `#E06600`)
- **Navy Text & Header Bar**: `#101828`
- **Canvas Background**: `#F5F7FA`
- **Dominant Surface**: `#FFFFFF`
- **Border Hairlines**: `#E4E7EC` / `#D0D5DD`

## Typography
- Primary UI & Vietnamese display face: `Be Vietnam Pro` (weights 400, 500, 600, 700)
- Numeric / SKU / Price alignment: `JetBrains Mono` with `font-variant-numeric: tabular-nums`

## Motion System (`src/index.css`)
- Compositor-only transitions (`transform`, `opacity`, `box-shadow`, `border-color`).
- Key utilities: `.biz-enter` (360ms cubic-bezier settle), `.biz-card-hover` (180ms subtle lift), `.biz-img-zoom` (280ms image hover), `.biz-skeleton`.
- Full `@media (prefers-reduced-motion: reduce)` override disables all animation/transition durations.
- Hero carousel pauses on hover and includes an explicit Pause/Play toggle.

## Accessibility & Contrast Rules
- Visible keyboard focus outline (`2px solid #155EEF`, offset `2px`).
- Scrim overlay on photographic hero captions (`bg-[#101828]/80`) to preserve WCAG AA contrast.
- All map pin statuses pair colors with text labels in the legend footer (no hue-only signaling).
