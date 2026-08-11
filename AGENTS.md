# Project Guidelines: Malaysian Semiconductor Ecosystem Tracker

## Technical Architecture
- Framework: Next.js 14+ (App Router), TypeScript, Tailwind CSS
- Mapping Engine: Mapbox GL JS (`mapbox-gl`)
- Database: Supabase (PostgreSQL with PostGIS extension enabled)
- Icons & UI: Lucide React (`lucide-react`), `clsx`, `tailwind-merge`

## Database Schema Conventions
- Table: `semiconductor_facilities`
- Spatial Column: `location` (Type: `GEOGRAPHY(POINT, 4326)`)
- Custom ENUMs: `industry_segment`, `company_ownership`

## Frontend & Mapping Conventions
- Isolate all Mapbox canvas operations within client components under `src/components/map/`.
- Color-code map markers strictly by industry segment:
  - IC Design (`IC_DESIGN`): Purple (`#9333ea`)
  - Wafer Fab (`WAFER_FAB`): Blue (`#2563eb`)
  - OSAT / Packaging (`OSAT_ATP`): Emerald (`#059669`)
  - ATE / Equipment (`ATE_EQUIPMENT`): Amber (`#d97706`)
  - Materials & Chemicals (`MATERIALS_CHEMICALS`): Rose (`#e11d48`)
  - R&D / Academia (`R_AND_D_ACADEMIA`): Indigo (`#4f46e5`)

## Coding Standards
- Use functional React components with explicit TypeScript prop interfaces.
- Ensure all API routes in `src/app/api/` return valid GeoJSON FeatureCollections or JSON error objects with standard HTTP status codes.
- Do not commit environment variables (`.env.local`).
