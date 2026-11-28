# 🇲🇾 Malaysian Semiconductor Ecosystem Tracker

An interactive map of Malaysia's semiconductor value chain, inspired by the EU Chips Ecosystem Tracker. It covers IC design, wafer fabs, OSAT and advanced packaging, test equipment, materials, R&D and AI data centres, and tracks them against the **National Semiconductor Strategy (NSS)** and **NIMP 2030**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Mapbox](https://img.shields.io/badge/Mapbox_GL_JS-3-000000?logo=mapbox)
![Supabase](https://img.shields.io/badge/Supabase-PostGIS-3FCF8E?logo=supabase)
![Claude](https://img.shields.io/badge/Ingestion-Claude_API-D97757)

> Independent research project. Not affiliated with MITI, MIDA, CREST or the NSS secretariat.

## Features

- **Value-chain map:** clustered Mapbox map with markers coloured by segment, a clickable legend, a selection ring and fly-to.
- **Multi-site tracking:** one row per physical site (e.g. Intel Bayan Lepas, Batu Kawan and Kulim).
- **Faceted directory:** full-text search across name, zone, address and capabilities. Filter by segment, ownership, state and NSS-champion status, with live counts for each option.
- **KPI strip:** facilities shown, NSS champions, local ownership share, states and estimated workforce, all updated as you filter.
- **Facility drawer:** address with a Google Maps link, capabilities, workforce, linked NSS news, and a shareable deep link (`/?facility=<slug>`).
- **NSS targets:** the 5 headline targets with progress figures and verified press releases. Live items are merged from Supabase.
- **CSV export** of the filtered set, with spreadsheet formula injection neutralised.
- **Keyboard:** `/` to search, `Esc` to close. The layout is responsive, with an off-canvas sidebar on mobile.
- **Weekly AI ingestion:** a Claude-audited news pipeline keeps the feed and new facilities current.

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
│ Serper/RSS news → Claude structured audit → Nominatim → upsert         │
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
cp .env.example .env.local   # fill in Mapbox + Supabase keys
npm run dev                  # http://localhost:3000
```

Database: apply `supabase/migrations/0001_reference_schema.sql` to a fresh Supabase project with PostGIS. It was reconstructed from code, so diff it against an existing database before applying.

Checks:

```bash
npm run lint && npm run typecheck && npm run build
```

## Ingestion pipeline

```bash
pip install -r agents/requirements.txt
python agents/automated_pipeline.py --dry-run --limit 5 -v   # no writes
python agents/automated_pipeline.py                         # real run
```

| Variable | Required | Notes |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | yes | Claude audit step |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | yes, except with `--dry-run` | Writes through `agent_upsert_facility` |
| `SERPER_API_KEY` | no | Falls back to Google News RSS |
| `CLAUDE_MODEL` | no | Default `claude-haiku-5-5` |

The GitHub Actions workflow `.github/workflows/ingestion-cron.yml` runs every Sunday and can also be triggered manually with dry-run and limit inputs. It needs the repository secrets `ANTHROPIC_API_KEY`, `SERPER_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## Working with AI agents

`CLAUDE.md` is the agent guide (`AGENTS.md` and `.cursorrules` are symlinks to it). Project skills live in `.claude/skills/`. Agents must update the relevant skill after every task, and a Stop hook (`.claude/hooks/check-skills-updated.sh`) enforces this.
