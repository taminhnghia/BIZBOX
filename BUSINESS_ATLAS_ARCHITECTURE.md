# BIZBOX V7.0 — Business Atlas & Knowledge Graph Architecture

## Overview
`DirectoryAtlasView` (`/directory`, `/atlas`) unifies the Business Directory and lightweight Business Knowledge Graph using pure TypeScript data structures and SVG rendering—no paid graph database or external map API is required.

## View Modes
1. **Grid**: Company cards with verification status, Contact Sphere tags, provenance label, Follow/Save/Compare actions.
2. **List**: Sortable/filterable table for dense B2B scanning.
3. **Map**: Reuses `BizboxMap` (Leaflet + OpenStreetMap HTTPS tiles) with lazy loading. All seeded coordinates are approximate DEMO coordinates.
4. **Knowledge Graph**: Browser-native SVG graph built by `buildBusinessGraph()` linking Companies, Contact Spheres, and Power Teams. Edges carry explicit provenance (`verified`, `company_declared`, `suggested`, `demo`).
5. **Digital Catalogue**: Structured summary card layout ready for B2B sourcing review.

## Deterministic Business DNA Matching
`matchCompaniesByDna()` recommends complementary partners based on shared Contact Spheres, Product Spheres, declared current needs vs. products/services, and region. It never invents percentage confidence scores and always requires human confirmation before outreach.
