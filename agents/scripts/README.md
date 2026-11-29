# agents/scripts

One-off and maintenance scripts. All data lives in `data/*.json` (the Supabase
backend was retired on 2026-11-29; its schema is kept in
`docs/legacy-supabase-schema.sql`, older one-off scripts are in git history).
Run every script from the repo root with the project venv.

| Script | What it does |
| --- | --- |
| `seed_news_companies_2026_11.py` | Adds 9 sites named in MIDA/InvestPenang news (SPIL, Neural Semiconductor, ESTEK, RIGOL, DENSO Bangi, NTT, Bridge, GDS, YTL) to `data/facilities.json`. Idempotent; also exports the `row()` helper. |
| `seed_directory_companies_2026_11.py` | Adds 5 MSIA charter members (Lam Research, Indium, Celestica Johor, Plexus, Tokyo Electron) from their own locations pages. |
| `fix_curated_nss_feed.py` | Rebuilds `data/nss_curated.json` (the hand-picked NSS press releases) from MIDA's listing: real titles, dates and summaries; drops unknown facility links. |
| `missing_companies_report.py` | Markdown list of companies possibly missing from the map (unlinked news + directory members); used by the weekly `missing-companies.yml` workflow. |
| `discover_careers.py` | Finds each company's careers page (from its own site) and job-board system; writes `agents/output/careers_discovery.json` for review before editing `config/job-sources.json`. |
