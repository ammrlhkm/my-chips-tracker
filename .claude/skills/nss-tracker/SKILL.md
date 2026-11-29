---
name: nss-tracker
description: Maintain National Semiconductor Strategy (NSS) headline targets, progress figures and the verified press-release feed shown in the NSS modal and facility drawer. Use when updating NSS progress, adding news, or changing /api/nss-milestones.
---

# NSS tracker

## Sources of data
- **Targets:** `src/data/nss-targets.ts`: five `NSS_TARGETS` with `current_achievement`, `progress_percent` (`number | null`), `progress_is_proxy`, `achievement_sources[]`. Update `NSS_DATA_AS_OF` when you edit them.
- **Curated releases:** `data/nss_curated.json` (category → items), imported as `NSS_NEWS_FEED`. Rebuild/verify with `venv/bin/python agents/scripts/fix_curated_nss_feed.py`: title + date from MIDA's listing, summary from the release, unknown facility slugs dropped.
- **Agent news:** `data/nss_news.json`. `loadNssTargets()` merges rows from hosts in `config/news-sources.json`, de-dupes on `source_url` (curated wins, but borrows the agent's `facility_slug` if it has none) and sorts newest first.
- The targets + news are **built into each static page** (prop `nssTargets`); `GET /api/nss-milestones` (static) returns the same data for outside use.

## Rules
- Every update needs a real, article-level `source_url`. No homepages or category pages.
- **Never estimate progress.** `progress_percent` stays `null` (UI shows "no official data") unless an official figure exists; a figure derived from official numbers must set `progress_is_proxy: true` and say so in `current_achievement`. Every indicator lists `achievement_sources` (official URLs). As of 2026-11 MIDA publishes no cumulative NSS tally; quarterly "approved investments" releases (E&E figures) are the best source.
- Don't trust dates/summaries from memory: verify against the MIDA listing (`list_mida_releases`).
- Set `facility_slug` on an update when it concerns a mapped site. That links it in the modal and shows it in the facility drawer.
- `date` is free text (`"May 2024"`), and sorting uses `Date.parse`. Keep it parseable (month + year).
- The 3 NSS phases are static copy in `NSSFrameworkModal.tsx`.

## Changelog
- 2026-11-29: Moved the static feed out of the route into `src/data/nss-targets.ts`. Dropped the legacy alias fields (`goal_number`, `pillar`, `lead_agency_or_hub` → `lead_agency`). Removed the fabricated 50% progress fallback. Facility drawer now shows linked news.
- 2026-11-29: Pipeline now ingests MIDA releases by default (free), so live items appear in the modal without any paid API.
- 2026-11-29: Live news is no longer limited to `/media-release/`. Any host in `config/news-sources.json` is trusted. Remapped curated slugs to existing facilities (TF-AMD, Bosch, Micron); 10 of 16 curated items now link.
- 2026-11-29: Replaced unsourced progress figures (RM319.5B, 4 champions, 25k engineers, RM14.2B) with sourced indicators; only Target 1 has a (proxy) percentage: RM125.1B approved E&E investment 2024–9M 2026 ≈ 25%. Rebuilt the curated feed from MIDA (most dates were wrong, 6 slugs pointed at non-existent facilities, one off-topic item dropped) into `data/nss_curated.json`. News is now server-rendered into every page; no client fetch, no loading/error states.
