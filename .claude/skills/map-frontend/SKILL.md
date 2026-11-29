---
name: map-frontend
description: Conventions for the Next.js + Mapbox UI of the tracker. Use when changing pages, components, the map, filters, CSV export, or the API routes under src/app/api.
---

# Map frontend

## Data flow
1. `src/app/page.tsx` (server, `revalidate = 300`) calls `loadFacilities()` from `src/lib/data.ts`. With `DATA_BACKEND=local` (default without Supabase) it reads `data/facilities.json`; otherwise it calls the Supabase RPC `get_facilities_geojson`. Both go through `normalizeFacilityRow` (`src/lib/facilities.ts`).
2. `EcosystemTracker` (client) owns all state: `filters`, `selectedSlug`, `flyTo`, modal/sidebar open flags, lazily fetched NSS targets. Selection syncs to `?facility=<slug>` (deep links).
3. Filtering is pure: `applyFilters(facilities, filters, ignore?)` in `src/lib/filters.ts`. Empty arrays mean "no restriction". Facet counts use `ignore` to exclude their own dimension.
4. `MapView` receives the already-filtered list and calls `setData(toFeatureCollection(...))`. It never fetches.

## Components
| File | Role |
| --- | --- |
| `components/map/MapView.tsx` | **All** Mapbox code: init, layers (`clusters`, `cluster-count`, `facility-selected`, `facility-points`), hover tooltip, click → `onSelect(slug)`, fly-to, fit Malaysia. Loaded via `next/dynamic` with `ssr:false`. |
| `components/map/MapLegend.tsx` | Clickable segment legend (toggles segment filter) with counts |
| `components/ui/AppHeader.tsx` | Title, KPI strip (`summarize()`), NSS + CSV buttons, mobile sidebar toggle |
| `components/ui/FilterSidebar.tsx` | Search, directory list, faceted filters. Off-canvas below `lg`, collapsible at `lg` and wider |
| `components/ui/FacilityDetailDrawer.tsx` | Right drawer; related NSS news matched by `facility_slug` |
| `components/ui/NSSFrameworkModal.tsx` | NSS phases, targets, press releases; links to facilities |
| `components/ui/NewsFeed.tsx` | Sidebar **News** tab: all news newest-first, NSS-target chips, link to facility |
| `components/ui/InsightsModal.tsx` | Stat tiles + ranked bar lists (by state: one neutral hue; by segment: segment colours with names) + ownership tiles. Reflects the current filters. |
| `lib/geo.ts`, `lib/time.ts` | `nearbyFacilities` (drawer "Nearby within 10 km"), `timeAgo` (header freshness from `data/agent_status.json`) |

## Rules
- Segment colours/labels come only from `SEGMENTS` in `src/lib/segments.ts` (mandated in CLAUDE.md). Don't hard-code hex values in components.
- Popup HTML is a string, so pass all DB text through `escapeHtml`.
- Map feature properties lose arrays/objects. Look facilities up by `slug` (`bySlugRef`) instead of parsing properties.
- Use `cn()` for conditional classes. Tailwind v4 (`@import "tailwindcss"`, tokens in `globals.css`).
- Keyboard: `/` focuses search, `Esc` closes modal → drawer → mobile sidebar.
- API routes return the payload or `{error}` with status 503/502/500. Types: `FacilityFeatureCollection`, `NSSHeadlineTarget[]`, `ApiError`.
- `react-hooks/set-state-in-effect` is enforced. Only suppress it with a comment when syncing from an external system.

## Verify
`npm run check` (lint + typecheck) then `npm run build`. ESLint ignores `agents/**` and `venv/**`. Without network access, the build logs a Supabase `fetch failed` and pre-renders the error state. That's expected.

## Changelog
- 2026-11-29: Full rewrite. Single server fetch, shared lib (`segments`, `facilities`, `filters`, `csv`, `data`), legend, faceted filters, deep links, XSS-safe tooltip, mobile layout. Removed StatsBar, HeaderNavigation, EditorialHeader, LeftSidebar, NSSProgressBanner.
- 2026-11-29: `src/lib/data.ts` gained `dataBackend()`. `local` reads `data/facilities.json` + `data/nss_news.json` via fs; `supabase` keeps the RPC path. NSS live news is de-duplicated across all targets (curated entries win).
- 2026-11-29: Added the News tab, Insights modal, nearby facilities, per-facility news badges and a "News updated X ago" header. NSS news is fetched on mount. Live news is filtered by the hosts in `config/news-sources.json`. The segment palette fails the deuteranopia check (IC Design purple vs Wafer Fab blue, ΔE 1.3); colours are mandated, so always pair them with text labels.

## Design system (2026-11-29 redesign)
- Layout: `MapView` is full-bleed (`absolute inset-0`). A `pointer-events-none` overlay holds the floating `AppHeader` (glass) and `FilterSidebar` (glass-strong). `MapLegend` is a centred chip bar at the bottom (legend + segment filter, short labels from `SEGMENTS[s].short`). `FacilityDetailDrawer` is a floating card below the header on desktop and keeps the map clickable. `WelcomeCard` shows on first visit (`localStorage: welcome-dismissed-v1`).
- Theme: `data-theme` on `<html>` is set before paint by the inline script in `layout.tsx` (default dark, `localStorage: theme`). `useTheme()` toggles it, and `MapView` swaps `dark-v11`/`light-v11` and re-adds its layers on `style.load`.
- Map look: glow layer (`facility-glow`, `circle-blur`) under segment dots; clusters are glass discs with a gold ring. The view opens on Peninsular Malaysia; the globe button fits all of Malaysia. `usePanelPadding` tells fits/fly-tos which area the panels cover.
- Keep the Mapbox logo and attribution visible: the sidebar stops at `lg:pb-11`, and the chip bar sits at `bottom-10` on mobile.
- Mapbox paint gotcha: `['zoom']` must be the input of a top-level `interpolate`/`step`. Put per-feature factors inside each stop.
- `useCountUp` animates the header KPIs (respects reduced motion).
- Screenshot loop: `node shot.js <url> <png> [w] [h]` (Playwright in the scratchpad), with env `THEME=light`, `DISMISS=1`, `CLICK=<selector>`.
- 2026-11-29: Redesigned to the dark glass UI with a light toggle, glowing markers, chip-bar legend, welcome card, animated KPIs and mobile header fixes. Fixed the NSS target label/percent layout.
- 2026-11-29: Drawer header glow is an absolutely positioned radial gradient with a vertical `mask-image` fade (the old fixed-height band left a hard edge above the name). Added `src/app/opengraph-image.tsx` (1200×630 social card with live counts) plus OG/Twitter metadata; `metadataBase` comes from `NEXT_PUBLIC_SITE_URL` and must be the public URL once deployed, or LinkedIn previews break.
- 2026-11-29: Deployed on Vercel. `next.config.ts` uses `outputFileTracingIncludes` so `data/*.json` ships with the serverless functions (fs reads aren't traced automatically).
