---
name: facility-data
description: Add, correct, relocate or de-duplicate semiconductor facilities in `data/facilities.json`. Use when the user names a company/site that is missing, mis-placed, duplicated or mis-classified on the map.
---

# Facility data

## Record shape
Mirror of `SemiconductorFacility` in `src/lib/types.ts`:
`name, slug (unique, kebab-case), parent_company, ownership_type, segment, address, state, industrial_zone, location (lng/lat), description, website_url, google_maps_url, year_established, estimated_workforce, capabilities text[], is_nss_champion`.

- `segment` ∈ `IC_DESIGN | WAFER_FAB | OSAT_ATP | ATE_EQUIPMENT | MATERIALS_CHEMICALS | R_AND_D_ACADEMIA | DATA_CENTER_AI`
- `ownership_type` ∈ `LOCAL_MNC | LOCAL_SME_STARTUP | FOREIGN_MNC`
- `country`: `MY` (default) or `SG`. Singapore sites use `state: "Singapore"` and only show in the map's MY + SG mode.
- `state`: use the canonical names already in the data (`Penang`, `Kedah`, `Selangor`, `Kuala Lumpur`, `Johor`, `Melaka`, `Negeri Sembilan`, `Perak`, `Sarawak`, `Sabah`, `Kelantan`). The sidebar's state list is derived from the data, so a typo creates a new filter entry.

## Rules
- **One row per physical site.** Multi-site companies get distinct slugs (`intel-penang-bayan-lepas`, `intel-kulim`), not one row per company.
- **Malaysia only.** Coordinates must fall inside lng 99.6–119.3, lat 0.8–7.5 (`isInMalaysia` in `src/lib/segments.ts`). Rows with `0,0` or missing coordinates are dropped by `normalizeFacilityRow`.
- Coordinates at building level where possible. Verify against Google Maps / OSM. Never use a "state centre" placeholder.
- `capabilities`: lowercase kebab-case tags (`rtl-verification`, `asic-design`). Never a segment code like `IC_DESIGN` (the segment is its own field). `cleanCapabilities` in `src/lib/facilities.ts` and `clean_capabilities` in the pipeline enforce this.
- `website_url` is the company's site, never a news article or a Google search URL.
- `is_nss_champion` only with a citable reason (NSS target contribution).
- Don't invent `estimated_workforce` / `year_established`. Leave them null.

## How to write
- **Source of truth: `data/facilities.json`** . Write a small idempotent script in `agents/scripts/` that edits the JSON (model: `seed_news_companies_2026_11.py`: skip existing slugs, `id` = uuid5 of the slug, `google_maps_url` from lat/lng, Malaysia bbox assert, `json.dumps(indent=2, ensure_ascii=False)`), add a line to `agents/scripts/README.md`, run it twice to prove idempotency.
- Each fact must come from a citable source (put the release URL in a comment). Coordinates: OSM Nominatim (`countrycodes=my`, generic User-Agent, ≥1 s between calls), building level if OSM has the company, else industrial-park level with `Map pin at industrial-park level.` in the description. If only a state/city is known, don't map it.
- After adding/renaming facilities run `venv/bin/python agents/automated_pipeline.py --relink` and diff `facility_slug` changes in `data/nss_news.json`.
- Deletions: by `slug`, never by name pattern.
- After writing, check `GET /api/facilities` shows the row with the expected coordinates.

## Changelog
- 2026-11-29: Skill created during the Claude rewrite; one-off scripts moved to `agents/scripts/`, SQL to `supabase/seeds/`.
- 2026-11-29: The source of truth is now `data/facilities.json` (local backend). Edit it directly or via a script, then check `/api/facilities`. Supabase-only instructions above apply when `DATA_BACKEND=supabase`.
- 2026-11-29: Documented the replay rebuild and the rule that new scripts must be appended to `replay.sh`.
- 2026-11-29: `agents/scripts/cleanup_duplicates_and_news_sites.py` merged 8 duplicate pairs (kept the specific slug, unioned capabilities) and added 7 facilities from MIDA releases at industrial-park precision (description says so). Carsem Ipoh S/M plants are distinct; don't merge them. Unplaceable sites (MKS, AMD R&D, congatec, AEM, JF Technology, ELNA PCB) stay off the map until an address is found.
- 2026-11-29: Filled year/workforce/website for Chipbond, Ferrotec, JHT, Sustio, Syntiant from their MIDA releases only (Ferrotec 2,200 = both Kulim plants; Sustio 1,400 = jobs per the Apr 2025 phase-2 release). AIXTRON (planned) and ROHM-Wako (release gives only new jobs) stay null. `estimated_workforce` also picks the flagship site for company-level news, so keep it accurate.
- 2026-11-29: Added 9 news-named sites via `seed_news_companies_2026_11.py` (SPIL Bandar Cassia, Neural Semiconductor, ESTEK, RIGOL, DENSO Bangi, NTT Cyberjaya, Bridge MY06, GDS Nusajaya, YTL Green DC Park); data centres 1 → 5. Not mapped (no site in sources): MKS, congatec, Arm, Microsoft. Rewrote "How to write" for the JSON source of truth; retired the replay rebuild.
- 2026-11-29: Discovery loop for missing companies: visitor suggestions arrive as GitHub issues (label `company-suggestion`, form `.github/ISSUE_TEMPLATE/suggest-company.yml`); `missing-companies.yml` opens a weekly issue (label `missing-company`) from `agents/scripts/missing_companies_report.py` (unlinked news of the last N days + optionally MSIA/CREST members not on the map from `config/industry-directories.json`; `not_same_company` lists known false matches). Treat both as leads: verify an address on the company's own site or a release before adding. Added 5 MSIA charter members from their own locations pages (`seed_directory_companies_2026_11.py`: Lam Research, Indium, Celestica Johor, Plexus, Tokyo Electron). Directory names need case-insensitive matching (`gaz.match(name) or gaz.match(name.upper())`): acronym aliases like BESI otherwise miss "Besi".
- 2026-11-29: Removed `IC_DESIGN` from 12 facilities' capabilities and lowercased `ASIC`/`RTL-verification`/`DFI`; added the capability rule above and normalisers in the site and pipeline.
- 2026-11-29: Supabase backend, replay rebuild and the Supabase-era one-off scripts deleted (they live in git history). JSON + idempotent scripts is the only path.
- 2026-11-29: Added `country` (`MY` | `SG`, default `MY`) to every row and 10 Singapore sites via `seed_singapore_sites_2026_11.py` (GlobalFoundries, Micron, Siltronic, UTAC x2, STATS ChipPAC, ASMPT, AEM, MediaTek, A*STAR IME), each from the company's own page. Singapore rows: `state: "Singapore"`, ownership relative to Singapore (SG-headquartered = local). `row()` in `seed_news_companies_2026_11.py` takes `country` and checks the matching bbox. Not mapped (blocked/unpublished): UMC, SSMC, VSMC, ST, AMAT, KLA, K&S, Infineon, Broadcom, Equinix, Digital Realty, Soitec.
- 2026-11-29: `config/industry-directories.json` now also holds the SSIA (Singapore) member list with `ssia_category` / `ssia_type` / `website` (387 members, parsed from the `data-category` / `data-type` attributes in the raw HTML of https://ssia.org.sg/membership-directory/ — note `www.ssia.org.sg` has a bad certificate, use the bare host). The missing-companies report lists them under "SSIA members (Singapore)".
- 2026-11-29: +34 Singapore sites via `seed_singapore_ssia_2026_11.py` (SG total 44). Method that scales when company sites block bots: **who/what from a directory, where from OpenStreetMap**. SSIA categories → segments (foundry/IDM → WAFER_FAB, fabless/EDA → IC_DESIGN, OSAT, equipment + equipment parts/automation → ATE_EQUIPMENT, materials, institutes of higher learning → R_AND_D_ACADEMIA; skip logistics/professional/software/construction/sustainability); type → ownership (MNC → Foreign, SME → local SME, institution → local). Nominatim (`countrycodes=sg`, 1 req/s) by full name, then by distinctive words; accept only office/industrial/company-type features whose name contains the company's key word, then **check every match by hand**: 17 of 51 were wrong (Leica for VX Instruments, a library for POET, a preschool for MMI, a coffee shop for Kian Ho, ITE East for ITE Central...) or duplicates. When OSM's `address.industrial` is the feature name, use the suburb as zone. Descriptions say only what the sources say ("what this site does is not published in our sources"). The OSM feature id is kept in the script (`osm`).
