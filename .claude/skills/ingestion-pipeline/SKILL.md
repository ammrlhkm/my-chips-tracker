---
name: ingestion-pipeline
description: Run, debug or modify the Claude-powered news ingestion pipeline (agents/automated_pipeline.py) and its weekly GitHub Actions cron. Use for anything about Serper/RSS news search, the Claude audit step, Nominatim geocoding or nss_news_updates ingestion.
---

# Ingestion pipeline

`agents/automated_pipeline.py`. Weekly via `.github/workflows/ingestion-cron.yml` (Sun 00:00 UTC, manual dispatch with `dry_run` / `limit`).

## Flow
1. Load known `nss_news_updates.source_url` and facility slugs from Supabase.
2. `fetch_news`: Serper.dev News over `NSS_QUERY_MATRIX` (5 NSS targets), or Google News RSS if `SERPER_API_KEY` is missing. Resolves canonical URLs and skips known ones.
3. `audit_article`: Claude `messages.parse` into the pydantic `SemiconductorEntityAudit` (segment/ownership are `Literal` enums). The NSS framework is in a cached system prompt. Non-Malaysian / non-semiconductor results are dropped.
4. `Geocoder`: Nominatim (`countrycodes=my`, 1 req/s), address then industrial zone. Results must be inside the Malaysia bbox. **No fallback coordinate.** If geocoding fails, the facility is skipped.
5. New facilities go through `agent_upsert_facility`. **Existing slugs are not overwritten** (protects curated rows). The news row is upserted on `source_url`.

## Run
```bash
pip install -r agents/requirements.txt
python agents/automated_pipeline.py --dry-run --limit 5 -v   # no DB writes
python agents/automated_pipeline.py                         # real run
```
Env (`.env.local` at repo root or GH secrets): `ANTHROPIC_API_KEY` (required), `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (required unless dry run), `SERPER_API_KEY` (optional), `CLAUDE_MODEL` (default `claude-haiku-5-5`), `NOMINATIM_USER_AGENT`.
Exit codes: 0 ok, 1 DB errors occurred, 2 missing config.

## Rules
- LLM provider is **Claude only** (`anthropic` SDK). Never reintroduce Gemini / `google-genai`.
- Rely on SDK retries (`max_retries`). No hand-rolled sleep loops except Nominatim's rate limit.
- Never write the article URL into `website_url`.
- Prompt or schema changes must stay in sync with the ENUMs in `src/lib/types.ts` and the DB.
- Articles the audit rejects aren't stored, so later runs re-audit them (cheap on Haiku).

## Changelog
- 2026-11-29: Migrated from Gemini (`gemini-3.6-flash`) to Claude structured outputs. Removed the free-tier pacing hacks. Added `--dry-run`/`--limit`, skipping of known URLs, Malaysia bbox geocoding without a fallback pin, and protection for existing slugs. Deleted the fabricating `data_agent.py` + `agent-cron.yml`.
