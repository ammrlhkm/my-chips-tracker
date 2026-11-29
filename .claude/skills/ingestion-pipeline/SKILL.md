---
name: ingestion-pipeline
description: Run, debug or modify the NSS news ingestion pipeline (agents/automated_pipeline.py + agents/nss_pipeline/) and its 6-hourly GitHub Actions cron. Use for anything about the MIDA/Serper news sources, gazetteer matching, NSS-target classification, the Ollama/Claude audit step, Nominatim geocoding or nss_news_updates ingestion.
---

# Ingestion pipeline

Entry point `agents/automated_pipeline.py`; modules in `agents/nss_pipeline/`. Weekly via `.github/workflows/ingestion-cron.yml` (Sun 00:00 UTC, manual dispatch with `dry_run` / `limit`).

**Hard requirement: it must run with zero paid API keys.** Paid services are optional add-ons.

## Modules
| File | Role |
| --- | --- |
| `config/news-sources.json` | **Source list** (id, name, kind `mida`/`rss`, url, `official`). Shared with the web app, which shows only these hosts. Add a feed here and nothing else is needed. |
| `nss_pipeline/sources.py` | `list_mida_releases` (scrapes `div.container.news` on mida.gov.my/media-release/), `fetch_mida_body`, `fetch_rss` (ElementTree, regex fallback for malformed feeds; headline + ≤400-char summary only), optional `search_serper`, `canonical_url` |
| `nss_pipeline/gazetteer.py` | `Gazetteer` (aliases: multi-word phrase = case-insensitive; single leading word must appear Capitalised; acronym must appear in CAPS; agency/place words are blocklisted; disambiguates multi-site companies by state/zone, then by words unique to one site's name/zone ("SiC" → Kulim Fab 3), then — only when the company is in the **headline**, the alias is in every site's own name and all sites share one company — falls back to the **flagship** site (largest `estimated_workforce`, ties → slug). Body-only and parent-only matches ("Hong Leong" Bank ≠ Carsem) stay unlinked when ambiguous), `is_semiconductor_related` (no ambiguous tokens like ate/sic/gan, no "blue-chip"; `SiC`/`GaN`/`IC` matched case-sensitively), `mentions_malaysia`, `classify_nss_target` |
| `nss_pipeline/auditors.py` | `OllamaAuditor` (`/api/chat`, `format`=pydantic JSON schema, temp 0), `ClaudeAuditor` (lazy `anthropic` import, `messages.parse`), `select_auditor` |
| `nss_pipeline/schema.py` | `SemiconductorEntityAudit`, `AUDIT_SYSTEM_PROMPT`, `NewsItem` |

## Flow
1. Load existing facilities (gazetteer) and `nss_news_updates.source_url`, plus `agents/.cache/seen_urls.json` (URLs already judged irrelevant).
2. Collect up to `--limit` (default 30) new articles, RSS first (freshest) then MIDA. Relevance prefilter: **official** sources (MIDA, InvestPenang) need a gazetteer match or semiconductor keywords; **press/global** feeds also need a Malaysia mention. Failures go into the seen cache. MIDA bodies are fetched only after the title passes.
3. Classify `GENERAL` items into one of the 5 NSS targets. Drop items that are neither semiconductor-related nor matched.
4. If an LLM auditor is active: an audit naming an existing facility (checked via the gazetteer) just links to it. New entities go to `agents/output/new_facility_candidates.json` (`--new-facilities review`, the default), get geocoded and upserted (`insert`), or are ignored (`skip`).
5. Upsert the news row (`facility_slug` = the resolved site, or the flagship for headline company-level news; null when unclear).

## Run
```bash
pip install -r agents/requirements.txt          # free deps (Claude: requirements-claude.txt)
python agents/automated_pipeline.py --dry-run --limit 10 -v      # free, no writes
python agents/automated_pipeline.py --provider ollama --dry-run  # needs `ollama serve` + `ollama pull qwen2.5:7b`
```
Flags: `--provider auto|rules|ollama|claude`, `--sources rss,mida[,serper]` (or individual source ids), `--new-facilities review|insert|skip`, `--limit N`, `--dry-run` (no DB or cache writes), `-v`.
Env: `AUDIT_PROVIDER`, `NEWS_SOURCES`, `OLLAMA_HOST`, `OLLAMA_MODEL`, optional `ANTHROPIC_API_KEY`/`CLAUDE_MODEL`, `SERPER_API_KEY`, `NOMINATIM_USER_AGENT`.
`auto` order: Ollama if reachable and the model is pulled, then Claude if a key exists, otherwise rules. On GitHub Actions, Ollama isn't reachable, so the cron runs rules unless the `ANTHROPIC_API_KEY` secret is set. The seen cache persists via `actions/cache`, and candidates upload as an artifact.

## Rules
- Never reintroduce Gemini / `google-genai` or Google News RSS (RSS terms restrict it to personal, non-commercial use, and its links are opaque redirects).
- Never overwrite existing facility rows from pipeline output. Never write an article URL into `website_url`.
- Never place a facility at a fallback coordinate. If geocoding fails, skip it.
- Keep ENUM `Literal`s in `schema.py` in sync with `src/lib/types.ts` and the DB.
- The web app only shows news whose URL contains `/media-release/` (see the `nss-tracker` skill), so MIDA items appear right away and Serper items don't.
- If MIDA changes its HTML, update the selectors in `sources.py`. The symptom is "MIDA listing -> 0 releases".

## Changelog
- 2026-11-29: Migrated from Gemini to Claude structured outputs, removed the free-tier pacing hacks, added `--dry-run`/`--limit`, known-URL skipping, a Malaysia bbox for geocoding with no fallback pin, and protection for existing slugs. Deleted the fabricating `data_agent.py` + `agent-cron.yml`.
- 2026-11-29: Made it free by default. Added the MIDA source, a no-LLM gazetteer + NSS classifier, a local Ollama provider, and a seen-URL cache. LLM-proposed facilities now go to a review file by default. Claude/Serper are optional, and `anthropic` moved to `requirements-claude.txt`. Removed Google News RSS. Split the code into the `nss_pipeline/` package.
- 2026-11-29: Added `LocalStore` (`DATA_BACKEND=local`, atomic JSON writes to `data/`), now the default when Supabase isn't configured. Runs every 6 h via `chips-agent.timer` (see the `local-agent` skill).
- 2026-11-29: Added free RSS sources (InvestPenang, Malay Mail, FMT, Business Today, The Sun, Digital News Asia, EE Times Asia) via `config/news-sources.json`; The Star, NST, Bernama and MSIA feeds were blocked or broken and are left out. Tightened relevance (Malaysia requirement for press feeds, case-aware gazetteer aliases, safer keyword list). Writes `data/agent_status.json` after each local run.
- 2026-11-29: Matching is now title-first (`Gazetteer.match_article`): the headline company wins over partners named in the body. That fixed a Ferrotec article linked to Applied Materials. RSS cleanup strips `[Press Release]` prefixes and "The post … appeared first on …" boilerplate; summaries are ≤320 chars cut at a sentence. `--relink` re-matches and cleans all stored news (run it after changing facilities or matching rules).
- 2026-11-29: `ingestion-cron.yml` is now the production agent: every 6 h (`17 */6 * * *`), `DATA_BACKEND=local`, commits data + `agents/.cache/seen_urls.json` back to the branch (needs `permissions: contents: write`). Each push redeploys Vercel. `ci.yml` ignores data-only pushes. These files are no longer gitignored.
- 2026-11-29: Gazetteer links multi-site company news: site-word tie-break, then headline-only flagship fallback (`Facility.estimated_workforce`, read by both stores). `--relink` took linked news from 32 to 46 of 86. After changing matching, run `venv/bin/python agents/automated_pipeline.py --relink` and diff `facility_slug` changes before committing.
- 2026-11-29: Added `agents/scripts/missing_companies_report.py` + weekly `.github/workflows/missing-companies.yml` (Mon 01:00 UTC; manual run takes `days` and `directory`). It imports only `nss_pipeline.gazetteer` (stdlib-only), so the workflow needs no pip install. Headlines led by agency/event/place words are skipped when guessing company names.
- 2026-11-29: `clean_capabilities()` normalises LLM-proposed capability tags before upsert (kebab-case, no segment codes).
- 2026-11-29: Removed the Supabase `Store`, `connect()` and the `supabase` requirement; `LocalStore` (data/*.json) is the only store and `DATA_BACKEND` is gone. Added `agents/tests/` (stdlib unittest, run in CI's pipeline job): gazetteer regressions (site words, flagship, Hong Leong, body-only, acronym/word casing), filters, classifier, `guess_company`, `clean_capabilities`. Add a test whenever you fix a matching bug.
- 2026-11-29: `entity_for()` sets a company `entity_linked` only when a site resolved; otherwise the neutral `Malaysian semiconductor ecosystem` (relink used to keep stale labels like "Applied Materials" on SEMICON news). `fix_curated_nss_feed.py` likewise keeps curated labels only with a real facility link.
- 2026-11-29: **Gotcha: CI and both cron workflows run Python 3.11, local venv is 3.12.** No nested same-quote f-strings (`f"{d['k']}"` inside `f'...'`), no other 3.12-only syntax. Verify with real 3.11 (`ast.parse(feature_version=...)` does NOT catch it): `venv/bin/uv run --no-project --python 3.11 --with-requirements agents/requirements.txt python -m unittest discover -s agents/tests` (uv installed in the venv; `uv python install 3.11` done).
- 2026-11-29: `LocalStore.facilities()` returns Malaysian rows only (`country` missing or `MY`): Singapore sites must never receive Malaysian news links (test: `CountryScopeTest`). The missing-companies report still matches all countries.
