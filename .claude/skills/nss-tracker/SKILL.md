---
name: nss-tracker
description: Maintain National Semiconductor Strategy (NSS) headline targets, progress figures and the verified press-release feed shown in the NSS modal and facility drawer. Use when updating NSS progress, adding news, or changing /api/nss-milestones.
---

# NSS tracker

## Sources of data
- **Baseline:** `src/data/nss-targets.ts`. Five `NSS_TARGETS` (RM500B investment, 10 local champions, global R&D hub, 60k engineers, RM25B fiscal) plus `NSS_NEWS_FEED` keyed by `NSSTargetCategory`. Update `NSS_DATA_AS_OF` when you edit the figures.
- **Live:** Supabase `nss_news_updates`, written by the ingestion pipeline. Its default free source is MIDA media releases, which always pass the filter below; the `nss_target` comes from keyword classification, so spot-check it. `loadNssTargets()` in `src/lib/data.ts` merges rows whose `source_url` matches `VERIFIED_SOURCE_PATTERN` (`/media-release/`, i.e. MIDA press releases). It de-dupes on `source_url` across all targets (curated wins) and sorts by date, newest first.
- `GET /api/nss-milestones` (ISR 10 min) returns `NSSHeadlineTarget[]`.

## Rules
- Every update needs a real, article-level `source_url`. No homepages or category pages.
- Keep `current_achievement` text and `progress_percent` consistent. Progress figures are editorial estimates, so cite the source in an update item.
- Set `facility_slug` on an update when it concerns a mapped site. That links it in the modal and shows it in the facility drawer.
- `date` is free text (`"May 2024"`), and sorting uses `Date.parse`. Keep it parseable (month + year).
- The 3 NSS phases are static copy in `NSSFrameworkModal.tsx`.
- The legacy `nss_milestones` table (`supabase/seeds/seed_nss_progress_schema.sql`) is **not read by the app**.

## Changelog
- 2026-11-29: Moved the static feed out of the route into `src/data/nss-targets.ts`. Dropped the legacy alias fields (`goal_number`, `pillar`, `lead_agency_or_hub` → `lead_agency`). Removed the fabricated 50% progress fallback. Facility drawer now shows linked news.
- 2026-11-29: Pipeline now ingests MIDA releases by default (free), so live items appear in the modal without any paid API.
- 2026-11-29: Live news is no longer limited to `/media-release/`. Any host in `config/news-sources.json` is trusted. Remapped curated slugs to existing facilities (TF-AMD, Bosch, Micron); 10 of 16 curated items now link.
