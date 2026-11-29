# Malaysian Semiconductor Ecosystem Tracker: agent guide

Interactive map of Malaysia's semiconductor value chain, tracked against the
National Semiconductor Strategy (NSS). `AGENTS.md` and `.cursorrules` are
symlinks to this file. Edit this file only.

## ⚠️ Mandatory: keep project skills current

Project skills live in **`.claude/skills/`**. Each subfolder has a `SKILL.md`
that captures the conventions, commands and lessons for one area of the codebase:

| Skill | Covers |
| --- | --- |
| `facility-data` | Adding, correcting, de-duplicating facilities; slugs, enums, coordinates |
| `map-frontend` | Next.js UI, Mapbox canvas, components, `src/lib` helpers |
| `ingestion-pipeline` | `agents/automated_pipeline.py` + `agents/nss_pipeline/` (MIDA source, gazetteer, Ollama/Claude audit) and its cron |
| `nss-tracker` | NSS headline targets, news feed, `/api/nss-milestones` |
| `jobs-agent` | Careers links + daily Malaysian job openings (`agents/jobs_pipeline.py`, `config/job-sources.json`, `data/jobs.json`), drawer Careers section, Jobs tab |
| `careers-roadmap` | `/careers` page: career stages, skills and sourced salary statistics per sector (`src/data/careers.ts`) |
| `local-agent` | Always-on WSL setup: systemd services (site :3000, agent every 6 h, Ollama), keep-alive, local JSON data backend |

**Every time you finish a task, before you report back:**

1. Re-read the `SKILL.md` of every skill whose area you touched.
2. Update it so it matches the code as it is now: changed file paths,
   commands, env vars, schema, conventions, gotchas you hit.
3. Append a dated line to that skill's `## Changelog` section
   (`- YYYY-MM-DD: what changed and why`).
4. If the work falls outside every existing skill, create a new
   `.claude/skills/<kebab-name>/SKILL.md` (with `name` and `description`
   frontmatter) and add it to the table above.
5. Delete guidance that is no longer true. Stale skills are worse than none.

A Stop hook (`.claude/hooks/check-skills-updated.sh`) reminds you if source
files changed more recently than any skill. Don't silence it. Do the update,
or say explicitly why no skill needed changing.

## Architecture

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Map:** Mapbox GL JS (`mapbox-gl`), client-only, under `src/components/map/`
- **Data:** JSON files in `data/` (facilities, agent news, curated NSS releases), read at build time. No database (the retired Supabase schema is in `docs/legacy-supabase-schema.sql`)
- **Ingestion:** Python, every 6 h via GitHub Actions. **Free by default** (MIDA releases + rule-based matching); optional LLM audit via local Ollama (free) or Claude API (paid)
- **UI utilities:** `lucide-react`, `clsx` + `tailwind-merge` through `cn()` in `src/lib/cn.ts`

```
src/app/page.tsx               server component, fully static → loadFacilities()
src/app/facility/[slug]/       static page + OG card per facility; sitemap.ts, robots.ts; src/lib/site.ts = SITE_URL
src/app/api/facilities         GET → GeoJSON FeatureCollection
src/app/api/nss-milestones     GET → NSSHeadlineTarget[] (baseline + live news)
src/components/EcosystemTracker.tsx   client orchestrator (filters, selection, URL /facility/<slug>)
src/components/map/            MapView (all Mapbox code), MapLegend
src/components/ui/             AppHeader, FilterSidebar, FacilityDetailDrawer, NSSFrameworkModal
src/lib/                       types, segments (colours), facilities (normalise), filters, csv, data (server)
src/data/nss-targets.ts        curated NSS baseline
data/facilities.json           local facility snapshot; data/nss_news.json = agent output
deploy/                        systemd units + install-local-agent.sh (local site; local agent timer disabled)
.github/workflows/             ingestion-cron.yml = production news agent (commits data every 6 h); jobs-cron.yml = daily jobs agent; missing-companies.yml = weekly "possibly missing companies" issue; ci.yml
.github/ISSUE_TEMPLATE/        suggest-company.yml = visitor suggestions/corrections (linked from the sidebar and drawer)
config/industry-directories.json  MSIA + CREST member names (snapshot) for the missing-companies report
(hosting)                      Vercel builds `main`; env: NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN, NEXT_PUBLIC_SITE_URL
config/news-sources.json       news sources for the agent; also the website's trusted-host list
agents/automated_pipeline.py   ingestion entry point; agents/nss_pipeline/ = sources, gazetteer, auditors; agents/scripts/ = one-off scripts
agents/tests/                  matcher regression tests (stdlib unittest; run in CI)
```

## Data conventions

- `data/facilities.json`: one row per site, unique kebab-case `slug`, `country` `MY` | `SG` (Singapore sites appear only in the header's MY + SG mode; news/NSS/jobs/careers stay Malaysian); `segment` / `ownership_type` values mirror `src/lib/types.ts`.
- `data/nss_news.json`: written only by the news agent (unique `source_url`). `data/nss_curated.json`: hand-picked NSS releases, rebuilt from MIDA by `agents/scripts/fix_curated_nss_feed.py`.
- Every fact needs a source; never estimate NSS progress (see the `nss-tracker` skill).

## Frontend & mapping conventions

- All Mapbox canvas operations stay inside client components under `src/components/map/`.
- Colour map markers strictly by industry segment. The source of truth in code is `src/lib/segments.ts`:
  - IC Design (`IC_DESIGN`): Purple `#9333ea`
  - Wafer Fab (`WAFER_FAB`): Blue `#2563eb`
  - OSAT / Packaging (`OSAT_ATP`): Emerald `#059669`
  - ATE / Equipment (`ATE_EQUIPMENT`): Amber `#d97706`
  - Materials & Chemicals (`MATERIALS_CHEMICALS`): Rose `#e11d48`
  - R&D / Academia (`R_AND_D_ACADEMIA`): Indigo `#4f46e5`
  - Data Center & AI (`DATA_CENTER_AI`): Cyan `#0891b2`
- Escape any database text before injecting it into Mapbox popup HTML (`escapeHtml` in `MapView.tsx`).
- **Design system:** dark-first "glass over full-bleed map" UI with a light theme toggle. Use the semantic theme tokens from `globals.css` (`bg-app`, `bg-panel`, `bg-panel-2`, `text-fg`, `text-muted`, `text-subtle`, `border-line`, `bg-accent`/`text-accent-fg`, `text-good`, plus the `.glass` / `.glass-strong` classes). **Never** use raw `slate-*`/`white`/`amber-*` classes; they break the other theme.
- Segment colours are never the only cue (IC Design vs Wafer Fab fail the deuteranopia check), so always pair them with the segment name.
- Verify UI changes visually: screenshot with Playwright (headless Chromium with `--use-angle=swiftshader`). Windows Chrome headless can't render WebGL from WSL and shows a stuck map.

## Coding standards

- Functional React components with explicit TypeScript prop interfaces.
- API routes in `src/app/api/` return a valid GeoJSON FeatureCollection / JSON payload, or `{ "error": string }` with a proper HTTP status (503 not configured, 502 upstream DB error, 500 unexpected).
- Server-only modules import `server-only`.
- Never commit `.env.local` or any secret.
- No Gemini / Google GenAI. LLM providers are Ollama (free, local) or Claude via the optional `anthropic` SDK.
- The project must keep working with **zero paid API keys**. Paid services (Claude API, Serper) are optional add-ons, never requirements.

## Commands

```bash
npm run dev            # http://localhost:3000
npm run lint           # eslint
npm run typecheck      # tsc --noEmit
npm run build          # production build
pip install -r agents/requirements.txt
python agents/automated_pipeline.py --dry-run --limit 5   # free: MIDA + rules, no keys
```

Verify every change with `npm run lint && npm run typecheck && npm run build`
(TS) or `python -m unittest discover -s agents/tests` plus a `--dry-run` (pipeline) before calling it done.
