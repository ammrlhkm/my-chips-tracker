# 🇲🇾 Malaysian Semiconductor Ecosystem Tracker

An interactive map of Malaysia's semiconductor value chain, inspired by the EU Chips Ecosystem Tracker. It covers IC design, wafer fabs, OSAT and advanced packaging, test equipment, materials, R&D and AI data centres, and tracks them against the **National Semiconductor Strategy (NSS)** and **NIMP 2030**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Mapbox](https://img.shields.io/badge/Mapbox_GL_JS-3-000000?logo=mapbox)
![Supabase](https://img.shields.io/badge/Supabase-PostGIS-3FCF8E?logo=supabase)
![Free](https://img.shields.io/badge/Ingestion-free_by_default-2ea44f)

> Independent research project. Not affiliated with MITI, MIDA, CREST or the NSS secretariat.

## Features

- **Value-chain map:** clustered Mapbox map with markers coloured by segment, a clickable legend, a selection ring and fly-to.
- **Multi-site tracking:** one row per physical site (e.g. Intel Bayan Lepas, Batu Kawan and Kulim).
- **Faceted directory:** full-text search across name, zone, address and capabilities. Filter by segment, ownership, state and NSS-champion status, with live counts for each option.
- **KPI strip:** facilities shown, NSS champions, local ownership share, states and estimated workforce, all updated as you filter.
- **Facility drawer:** address with a Google Maps link, capabilities, workforce, linked NSS news, and a shareable deep link (`/?facility=<slug>`).
- **NSS targets:** the 5 headline targets with progress figures and verified press releases. Live items are merged from Supabase.
- **News feed** tab with every update from MIDA, InvestPenang and Malaysian and trade press, filterable by NSS target, plus news badges per facility.
- **Insights** panel: facilities by state and segment, ownership mix, workforce (follows your filters).
- **Nearby facilities** within 10 km in the facility drawer, and a "news updated X ago" freshness indicator.
- **CSV export** of the filtered set, with spreadsheet formula injection neutralised.
- **Keyboard:** `/` to search, `Esc` to close. The layout is responsive, with an off-canvas sidebar on mobile.
- **Weekly ingestion, free by default:** MIDA press releases are linked to mapped facilities by a rule-based matcher. An optional local LLM (Ollama) or the Claude API can propose new facilities for review.

## Architecture

```text
┌───────────────────────── Next.js App Router ──────────────────────────┐
│ page.tsx (server, ISR 5 min) → EcosystemTracker (client state)        │
│   AppHeader · FilterSidebar · MapView/MapLegend · Drawer · NSS modal  │
│ /api/facilities → GeoJSON FeatureCollection                            │
│ /api/nss-milestones → NSS targets (baseline + live news)               │
└───────────────────────────────┬───────────────────────────────────────┘
                                │ anon key, RLS read-only
┌───────────────────────────────▼───────────────────────────────────────┐
│ Supabase Postgres + PostGIS                                            │
│ semiconductor_facilities (GEOGRAPHY POINT 4326) · nss_news_updates     │
│ RPC get_facilities_geojson() · agent_upsert_facility() [service role]  │
└───────────────────────────────▲───────────────────────────────────────┘
                                │ service role
┌───────────────────────────────┴───────────────────────────────────────┐
│ agents/automated_pipeline.py (GitHub Actions, weekly)                  │
│ MIDA releases (+Serper) → gazetteer/rules (+Ollama|Claude) → upsert    │
└────────────────────────────────────────────────────────────────────────┘
```

| Path | What lives there |
| --- | --- |
| `src/app/` | Page, layout, API routes |
| `src/components/map/` | All Mapbox code (`MapView`, `MapLegend`) |
| `src/components/ui/` | Header, sidebar, drawer, NSS modal |
| `src/lib/` | Types, segment colours, normalisation, filters, CSV, server data loaders |
| `src/data/nss-targets.ts` | Curated NSS baseline |
| `agents/` | Ingestion pipeline (`scripts/` holds one-off data fixes) |
| `supabase/` | Reference schema migration and historical seeds |
| `.claude/skills/` | Project skills for AI coding agents (see `CLAUDE.md`) |

## Getting started

```bash
git clone https://github.com/ammrlhkm/my-chips-tracker.git
cd my-chips-tracker
npm install
cp .env.example .env.local   # add your Mapbox token; DATA_BACKEND=local needs nothing else
npm run dev                  # http://localhost:3000
```

Data: by default the site reads `data/facilities.json` (105 facilities) and `data/nss_news.json` (written by the agent), with no database needed. To use Supabase instead, apply `supabase/migrations/0001_reference_schema.sql` (reconstructed from code; diff it before applying to an existing DB) and set `DATA_BACKEND=supabase`.

### Deploy (free): Vercel + GitHub Actions

- **Website:** Vercel builds `main` on every push. It needs `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`, `DATA_BACKEND=local` and `NEXT_PUBLIC_SITE_URL` (the public URL, used for LinkedIn previews).
- **News agent:** `.github/workflows/ingestion-cron.yml` runs every 6 h, commits `data/nss_news.json` + `data/agent_status.json`, and that push triggers a Vercel redeploy. No secrets are required.
- After the agent runs, `git pull` locally to get the latest data.

### Run it 24/7 locally (WSL2)

```bash
deploy/install-local-agent.sh       # website on :3000 + agent every 6 h + Ollama, survives logout/reboot
journalctl --user -u chips-agent -f # watch the agent
```

See `.claude/skills/local-agent/SKILL.md` for operations.

Checks:

```bash
npm run lint && npm run typecheck && npm run build
```

## Ingestion pipeline

Runs **without any paid API key**. The defaults are free:

| Step | Free default | Optional upgrade |
| --- | --- | --- |
| News sources | MIDA releases + RSS feeds (InvestPenang, Malay Mail, FMT, Business Today, The Sun, Digital News Asia, EE Times Asia), edited in `config/news-sources.json` | add `serper` + `SERPER_API_KEY` |
| Relevance + linking | Keyword filter + gazetteer of existing facilities | |
| AI audit (proposes new facilities) | None (`rules`) | Ollama on your own GPU (free) or the Claude API (paid) |
| Geocoding | OpenStreetMap Nominatim | |

```bash
pip install -r agents/requirements.txt
python agents/automated_pipeline.py --dry-run --limit 10 -v   # free, no writes
python agents/automated_pipeline.py                         # free, writes news rows

# Optional free local LLM (8 GB GPU is enough for a 7B model):
ollama serve &            # or run the Ollama app
ollama pull qwen2.5:7b
python agents/automated_pipeline.py --provider ollama --dry-run --limit 5
```

LLM-proposed facilities that aren't already mapped go to `agents/output/new_facility_candidates.json` for review. Nothing new is added to the map unless you pass `--new-facilities insert`. URLs judged irrelevant are cached in `agents/.cache/`, so each run looks further back.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATA_BACKEND` | no | `local` (JSON files in `data/`) or `supabase` |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | only for `supabase` | |
| `AUDIT_PROVIDER` | no | `auto` (default): Ollama if running, else Claude if a key is set, else `rules` |
| `OLLAMA_HOST`, `OLLAMA_MODEL` | no | Defaults `http://localhost:11434`, `qwen2.5:7b` |
| `ANTHROPIC_API_KEY` | no | Paid; install `agents/requirements-claude.txt` |
| `SERPER_API_KEY` | no | Paid after the free trial quota |

The weekly GitHub Actions workflow (`.github/workflows/ingestion-cron.yml`) needs only the Supabase secrets. The GitHub runner can't reach your local Ollama, so the cron uses rules mode unless you add `ANTHROPIC_API_KEY`. Review candidates are uploaded as a workflow artifact.

## Working with AI agents

`CLAUDE.md` is the agent guide (`AGENTS.md` and `.cursorrules` are symlinks to it). Project skills live in `.claude/skills/`. Agents must update the relevant skill after every task, and a Stop hook (`.claude/hooks/check-skills-updated.sh`) enforces this.
