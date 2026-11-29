---
name: jobs-agent
description: Careers links and Malaysian job openings of mapped companies (agents/jobs_pipeline.py, config/job-sources.json, data/jobs.json, the drawer "Careers" section and the sidebar Jobs tab). Use when adding a company's job board, debugging missing/odd jobs, or changing how jobs are shown.
---

# Jobs agent

## Flow
1. `agents/scripts/discover_careers.py` (manual): for each `website_url` in `data/facilities.json`, follow the company's own careers link and detect a known ATS (Workday, Greenhouse, Lever, SmartRecruiters, Ashby). Writes `agents/output/careers_discovery.json` for review only.
2. Verified entries go into **`config/job-sources.json`**: `companies.<key> = {name, domains[], careers_url, ats?}`. `domains` are website hosts without `www.`; a facility matches by its `website_url` host, so one entry covers all of a company's sites.
3. `agents/jobs_pipeline.py` (daily; `--only <key>` refreshes one company and merges it into the existing file, `.github/workflows/jobs-cron.yml`, 22:40 UTC) reads each ATS's public feed, keeps openings whose location matches the Malaysia regex, stores `{title, location, posted, url}` (max 40 per company, `total` = full count) in **`data/jobs.json`**. A failing feed keeps the previous listing (`stale: true`).
4. Site: `GET /api/jobs` (static) → `fetchJobs()` in `src/lib/jobs.ts` (one cached fetch). `FacilityJobs` (drawer "Careers" section: up to 5 openings, local ones first, link to careers page) and `JobsFeed` (sidebar Jobs tab, search, company → flies to the nearest site). Jobs are NOT in the static HTML (too big for 118 pages).

## Coverage (2026-11-29)
- 63 companies have a careers link; 17 have a readable board: Workday (Intel, Analog Devices, NXP, Altera, Nexperia, NTT, Flex, Jabil, Tokyo Electron, Vishay, Wolfspeed), SmartRecruiters (Western Digital, Renesas), Oracle Recruiting Cloud (Texas Instruments, onsemi, Cohu, First Solar).
- Careers link only: Eightfold (Lam, Micron, Plexus, ST, Infineon at jobs.infineon.com) answers 403/404 to automated clients; iCIMS (AMD, Keysight) and SuccessFactors (AT&S, Heraeus) have no simple public feed.
- Intel / ADI / NXP / Altera / Nexperia careers URLs were supplied by the user (their sites block automated visits). No careers link found (user checked too): Applied Materials, Melexis.
- Workday entries may set `host` (e.g. NXP is `nxp.myworkdayjobs.com`, no `wdN`) and `facets` (Workday location IDs from the company's own careers URL, e.g. `locations` / `locationCountry`). With facets every result is Malaysian, so multi-location postings ("2 Locations") are kept and labelled "(incl. Malaysia)".

## Rules
- Only public feeds the company's own careers page uses; store title/location/date/link, never descriptions. Low volume (once a day).
- `careers_url` must come from the company's own site (discovery or a manual check), never a job aggregator.
- Workday: POST `/wday/cxs/<tenant>/<site>/jobs` with `searchText: "Malaysia"`, then the location filter; relative "Posted N Days Ago" becomes an ISO date (`workday_date`), "30+ Days Ago" stays text. Oracle: GET `/hcmRestApi/resources/latest/recruitingCEJobRequisitions` with `finder=findReqs;siteNumber=<CX_n>,keyword=Malaysia`.
- **Respect refusals.** 403/429 = the company doesn't want this client: `PoliteSession` backs off twice on 429 (Retry-After may be an HTTP date), then the previous listing is kept (`stale`). Never tune headers/UA to get around bot protection. Repeated local test runs trigger Workday 429s; the daily GitHub run is usually fine.
- Jobs are sorted newest first (per company in the agent, globally in `JobsFeed`); undated ones last.
- Add a test in `agents/tests/` when changing location filtering or a reader.

## Changelog
- 2026-11-29: Created: careers discovery script, job sources config, daily jobs agent + workflow, drawer Careers section and sidebar Jobs tab.
- 2026-11-29: Added Oracle reader, 429 back-off, Workday relative dates, newest-first sorting; tests in `agents/tests/test_jobs.py`. First run: 479 openings from 10 boards.
- 2026-11-29: Added Intel (Penang+Kulim facets), Analog Devices (country facet), NXP (custom host) from user-supplied careers URLs; ST and Infineon as careers links (Eightfold). Workday reader gained `host`/`facets`. 689 openings after the run.
- 2026-11-29: Added Altera and Nexperia (Workday facets, user-supplied URLs); `--only` now writes (merges one company) instead of only printing. Workday `wd1` rate-limits repeated local runs: test one company at a time.
- 2026-11-29: CI failed: a nested same-quote f-string (valid only on Python 3.12+) broke `compileall` on CI's 3.11; the jobs workflow also uses 3.11. Fixed; see the ingestion-pipeline gotcha.
