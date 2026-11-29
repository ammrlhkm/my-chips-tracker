# One-off data scripts

Historical seed, fix and backfill scripts. They are kept for reference and are
not part of the scheduled pipeline (`agents/automated_pipeline.py`). Each reads
Supabase credentials from the repo-root `.env.local`. SQL seed files live in
`supabase/seeds/`; the reference schema is in `supabase/migrations/`.

Run from the repo root, e.g. `node agents/scripts/seed_database.js` or
`python agents/scripts/seed_stm_sites.py` (Python deps: `pip install -r agents/requirements.txt`).

| Script | Purpose |
| --- | --- |
| `seed_database.js` | Initial seed of core facilities via the `agent_upsert_facility` RPC. |
| `update_accurate_coordinates.js` | **Destructive:** deletes every row in `semiconductor_facilities`, then re-seeds curated multi-site facilities with precise coordinates. |
| `execute_gap_fill.js` | Upserts high-precision, building-level subsidiary sites (JS counterpart of `seed_gap_fill.sql`). |
| `execute_community_enrichment.js` | Upserts community/industry enrichment facilities (JS counterpart of `seed_community_enrichment.sql`). |
| `execute_nss_schema.js` | Seeds `nss_milestones` NSS policy targets with source links (table from `seed_nss_progress_schema.sql`). |
| `remove_incorrect_facilities.js` | Deletes incorrect Cyberjaya entries (Weeroc Space, SkyeChip Cyberjaya R&D Center) by slug. |
| `seed_msia_map_entities.py` | Upserts entities from the MSIA Silicon Malaysia ecosystem map across all regions. |
| `seed_stm_sites.py` | Upserts the three STMicroelectronics Malaysia locations. |
| `fix_melexis_kuching.py` | Corrects Melexis (Malaysia) Sdn Bhd's address and map pin in Kuching. |
| `fix_xfab_sarawak.py` | Consolidates duplicate X-FAB Sarawak rows into one canonical site. |
| `backfill_gmaps_urls.py` | Relocates NXP to Petaling Jaya, de-duplicates facilities, and backfills `google_maps_url`. |
| `seed_news_companies_2026_11.py` | Adds 9 sites named in MIDA/InvestPenang news (SPIL, Neural Semiconductor, ESTEK, RIGOL, DENSO Bangi, NTT, Bridge, GDS, YTL) directly to `data/facilities.json`. |
| `seed_directory_companies_2026_11.py` | Adds 5 MSIA charter members (Lam Research, Indium, Celestica Johor, Plexus, Tokyo Electron) from their own locations pages. |
| `missing_companies_report.py` | Markdown list of companies possibly missing from the map (unlinked news + directory members); used by the weekly `missing-companies.yml` workflow. |
| `replay/replay.sh` + `replay/build_snapshot.py` | (Retired: would drop later JSON edits.) Rebuild `data/facilities.json` by replaying the scripts above (historical order) against a recording fake Supabase. Used to recover the data after the Supabase project disappeared. |
