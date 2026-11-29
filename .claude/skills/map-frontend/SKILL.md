---
name: map-frontend
description: Conventions for the Next.js + Mapbox UI of the tracker. Use when changing pages, components, the map, filters, CSV export, or the API routes under src/app/api.
---

# Map frontend

## Data flow
1. `src/app/page.tsx` (server, **fully static**, no `revalidate`: data changes only via a commit, which rebuilds) calls `loadFacilities()` from `src/lib/data.ts`. It reads `data/facilities.json` through `normalizeFacilityRow` (`src/lib/facilities.ts`). Pages also call `loadNssTargets()` and pass `nssTargets` to `EcosystemTracker` (news is in the static HTML; no client fetch).
2. `EcosystemTracker` (client) owns all state: `filters`, `selectedSlug`, `flyTo`, modal/sidebar open flags, lazily fetched NSS targets. Selection syncs the address bar to `/facility/<slug>` (closing → `/`) via `history.replaceState`. The legacy `/?facility=<slug>` still opens and is rewritten. Prop `initialSlug` pre-selects a facility so its drawer is in the static HTML.
3. Filtering is pure: `applyFilters(facilities, filters, ignore?)` in `src/lib/filters.ts`. Empty arrays mean "no restriction". Facet counts use `ignore` to exclude their own dimension.
4. `MapView` receives the already-filtered list and calls `setData(toFeatureCollection(...))`. It never fetches.

## Components
| File | Role |
| --- | --- |
| `components/map/MapView.tsx` | **All** Mapbox code: init, layers (`clusters`, `cluster-count`, `facility-selected`, `facility-points`), hover tooltip, click → `onSelect(slug)`, fly-to, fit Malaysia. Loaded via `next/dynamic` with `ssr:false`. |
| `app/facility/[slug]/page.tsx` | One SSG page per facility (`generateStaticParams`, `dynamicParams = false`): own title/description/canonical, `Place` JSON-LD, renders `EcosystemTracker` with `initialSlug` |
| `app/facility/[slug]/opengraph-image.tsx` | Per-facility 1200×630 social card (segment, name, zone, year/workforce/ownership, NSS badge) |
| `app/sitemap.ts`, `app/robots.ts` | `/sitemap.xml` (home + every facility) and `/robots.txt` (all crawlable, incl. `/api/` the page fetches) |
| `lib/site.ts` | `SITE_URL` (`NEXT_PUBLIC_SITE_URL` → `https://$VERCEL_PROJECT_PRODUCTION_URL` → localhost), `SITE_NAME`, `facilityPath()` |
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

- API routes are `dynamic = 'force-static'` (built once per deploy). If you add a live data source, switch them back to `revalidate`.
- Vercel Analytics: `<Analytics />` from `@vercel/analytics/next` in `layout.tsx`; it only reports once Analytics is enabled in the Vercel project.

## Verify
`npm run check` (lint + typecheck) then `npm run build`. ESLint ignores `agents/**` and `venv/**`.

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
- 2026-11-29: Drawer header glow is an absolutely positioned radial gradient with a vertical `mask-image` fade (the old fixed-height band left a hard edge above the name). Added `src/app/opengraph-image.tsx` (1200×630 social card with live counts) plus OG/Twitter metadata; `metadataBase` comes from `SITE_URL` (`src/lib/site.ts`); `NEXT_PUBLIC_SITE_URL` must be the public URL, or LinkedIn previews break.
- 2026-11-29: Deployed on Vercel. `next.config.ts` uses `outputFileTracingIncludes` so `data/*.json` ships with the serverless functions (fs reads aren't traced automatically).
- 2026-11-29: SEO/sharing: static `/facility/<slug>` pages (104) with per-facility metadata, OG card and JSON-LD; `sitemap.xml`, `robots.txt`; address bar uses `/facility/<slug>`. Site is fully static (removed ISR, API routes `force-static`). Added Vercel Analytics. Deleted unused `public/nss_handbook_cover.jpg`. Gotcha: `npm install --omit=optional` strips native binaries (lightningcss, @next/swc) and breaks the build; reinstall without it and delete `.next/cache` + `.next/build`. Playwright: `npm i playwright-core@1.49.1` in the scratchpad matches the cached chromium-1148.
- 2026-11-29: "Suggest it" link at the end of the directory list and "Suggest a correction" in the drawer, both from `suggestCompanyUrl()` in `src/lib/site.ts` (GitHub issue form, prefilled via field ids for corrections). Visitors need a GitHub account.
- 2026-11-29: `normalizeFacilityRow` cleans capabilities (`cleanCapabilities`: kebab-case, lowercase, dedupe, drops segment codes), so the drawer's Capabilities chips stay consistent.
- 2026-11-29: Removed Supabase (`src/lib/supabase/`, `dataBackend()`, `@supabase/supabase-js`, `ws`). NSS targets/news are server-rendered props; `NewsFeed`/`NSSFrameworkModal` lost their loading/error states and `FilterSidebar` lost `onNewsOpen`. NSS modal hides the bar when `progress_percent` is null and lists `achievement_sources`.
- 2026-11-29: Phone pass at 390px: NSS header button has `aria-label` (icon-only on phones); nearby rows wrap names (`line-clamp-2`) and use `SEGMENTS[s].short` below `sm`; KPI strip fades at the right edge on phones (`mask-image`) to hint it scrolls. Added the drawer Careers section (`FacilityJobs`) and a fourth sidebar tab, Jobs (`JobsFeed`); the tab row scrolls sideways if it overflows. See the `jobs-agent` skill.
- 2026-11-29: Added `/careers` (static; `src/app/careers/page.tsx` + `src/components/careers/CareerRoadmap.tsx`, data in `src/data/careers.ts`): tracks IC Design → Wafer Fab → Packaging & Test → Equipment → Data Centres, stages with skills, sourced salary figures, CSS range chart (single accent hue, shared RM axis 0–12k, dashed DOSM professionals median, axis visible on phones), live openings (jobs filtered by company segment + title keywords) and a numbered sources list. Deep link `/careers#<track-id>` (also on hashchange). Header has a Careers link (graduation-cap icon). Added to sitemap.
- 2026-11-29: Region mode. `EcosystemTracker` keeps `includeSG` (default false; `?sg=1`, localStorage `region` = `my-sg`, or opening a Singapore facility page turns it on) and filters `initialFacilities` by `country` before everything else, so stats, legend, directory, insights and CSV follow the mode. Switching off removes a `Singapore` state filter and closes a Singapore drawer. Deep link runs once (`deepLinked` ref) so toggling doesn't re-fly. Header: `RegionToggle` (role=switch, "MY | +SG"), title becomes "Malaysia & Singapore", stat label "states + SG". CSV has a Country column; JSON-LD uses `f.country`. `/careers` counts Malaysian sites only.
