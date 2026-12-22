# BIZBOX V4.0 — Free Street Map Engine Guide (`BizboxMap`)

## Stack
- **Library**: `leaflet` (vanilla Leaflet inside React `useEffect` wrapper — zero React 19 peer dependency conflicts).
- **Tiles**: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` (free, HTTPS, zero API key or billing required).
- **Attribution**: Visible `© OpenStreetMap contributors` control + footer attribution note.

## Reference Note (`taminhnghia/NESTRA`)
Direct inspection of private/unindexed repository files inside `taminhnghia/NESTRA` was unavailable in this environment, so `BizboxMap` implements the standard production Leaflet + OpenStreetMap pattern requested in Phase 27.

## Features Implemented (`src/components/BizboxMap.tsx`)
- Custom HTML `divIcon` price/category pins (avoids broken default PNG marker paths on Vite/Vercel).
- Escaped HTML popup templates + external OpenStreetMap link.
- `ResizeObserver` + timed `invalidateSize()` so maps inside tabs/layouts never render blank/partial tiles.
- Tile load error fallback banner preserving full list functionality when tile servers are unreachable.
- Map ↔ list active hover sync, visible map bounds filter, fullscreen toggle, reset bounds button, and permission-based browser geolocation.
- Optional straight-line radius circle using `haversineDistanceKm` (`src/lib/geo.ts`), clearly labeled as **straight-line distance (đường chim bay)**, not driving distance.
- All seeded coordinates are explicitly flagged as **area-level DEMO coordinates**.

## Used In
- `/near-me` (`NearMeView.tsx`)
- `/space` (`SpaceView.tsx`)
- `/space/:slug` (`DetailViews.tsx` — `SpaceDetailView`)
