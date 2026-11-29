---
name: facility-data
description: Add, correct, relocate or de-duplicate semiconductor facilities in the Supabase `semiconductor_facilities` table. Use when the user names a company/site that is missing, mis-placed, duplicated or mis-classified on the map.
---

# Facility data

## Record shape
Mirror of `SemiconductorFacility` in `src/lib/types.ts`:
`name, slug (unique, kebab-case), parent_company, ownership_type, segment, address, state, industrial_zone, location (lng/lat), description, website_url, google_maps_url, year_established, estimated_workforce, capabilities text[], is_nss_champion`.

- `segment` ∈ `IC_DESIGN | WAFER_FAB | OSAT_ATP | ATE_EQUIPMENT | MATERIALS_CHEMICALS | R_AND_D_ACADEMIA | DATA_CENTER_AI`
- `ownership_type` ∈ `LOCAL_MNC | LOCAL_SME_STARTUP | FOREIGN_MNC`
- `state`: use the canonical names already in the data (`Penang`, `Kedah`, `Selangor`, `Kuala Lumpur`, `Johor`, `Melaka`, `Negeri Sembilan`, `Perak`, `Sarawak`, `Sabah`, `Kelantan`). The sidebar's state list is derived from the data, so a typo creates a new filter entry.

## Rules
- **One row per physical site.** Multi-site companies get distinct slugs (`intel-penang-bayan-lepas`, `intel-kulim`), not one row per company.
- **Malaysia only.** Coordinates must fall inside lng 99.6–119.3, lat 0.8–7.5 (`isInMalaysia` in `src/lib/segments.ts`). Rows with `0,0` or missing coordinates are dropped by `normalizeFacilityRow`.
- Coordinates at building level where possible. Verify against Google Maps / OSM. Never use a "state centre" placeholder.
- `website_url` is the company's site, never a news article or a Google search URL.
- `is_nss_champion` only with a citable reason (NSS target contribution).
- Don't invent `estimated_workforce` / `year_established`. Leave them null.

## How to write
- Preferred: a small, idempotent script in `agents/scripts/` that calls the `agent_upsert_facility` RPC with the **service-role key** from `.env.local` (the RPC is not executable by anon). Name it `fix_<slug>.py` / `seed_<topic>.py` and add a line to `agents/scripts/README.md`.
- The RPC upserts on `slug` and **overwrites** segment/address/location. Read the existing row first when correcting.
- Deletions: by `slug`, never by name pattern. `update_accurate_coordinates.js` wipes the whole table. Do not run it casually.
- Rebuild the snapshot from history: `agents/scripts/replay/replay.sh && venv/bin/python agents/scripts/replay/build_snapshot.py`. This replays every script listed in `agents/scripts/README.md` against a fake Supabase. If you add a new fix/seed script, append it to `replay.sh` in order, or the next rebuild loses the fix.
- After writing, check the result: `GET /api/facilities` (or the RPC) shows the row with the expected coordinates.

## Changelog
- 2026-11-29: Skill created during the Claude rewrite; one-off scripts moved to `agents/scripts/`, SQL to `supabase/seeds/`.
- 2026-11-29: The source of truth is now `data/facilities.json` (local backend). Edit it directly or via a script, then check `/api/facilities`. Supabase-only instructions above apply when `DATA_BACKEND=supabase`.
- 2026-11-29: Documented the replay rebuild and the rule that new scripts must be appended to `replay.sh`.
- 2026-11-29: `agents/scripts/cleanup_duplicates_and_news_sites.py` merged 8 duplicate pairs (kept the specific slug, unioned capabilities) and added 7 facilities from MIDA releases at industrial-park precision (description says so). Carsem Ipoh S/M plants are distinct; don't merge them. Unplaceable sites (MKS, AMD R&D, congatec, AEM, JF Technology, ELNA PCB) stay off the map until an address is found.
- 2026-11-29: Filled year/workforce/website for Chipbond, Ferrotec, JHT, Sustio, Syntiant from their MIDA releases only (Ferrotec 2,200 = both Kulim plants; Sustio 1,400 = jobs per the Apr 2025 phase-2 release). AIXTRON (planned) and ROHM-Wako (release gives only new jobs) stay null. `estimated_workforce` also picks the flagship site for company-level news, so keep it accurate.
