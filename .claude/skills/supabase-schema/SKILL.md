---
name: supabase-schema
description: Supabase/PostGIS schema work for the tracker (tables, ENUMs, RPC functions, RLS policies, migrations, seed SQL). Use when changing columns, enums, get_facilities_geojson, agent_upsert_facility or access rules.
---

# Supabase schema

## Layout
- `supabase/migrations/0001_reference_schema.sql`: idempotent reference schema **reconstructed from code, not dumped from prod**. Diff against the live DB (`supabase db diff` / `pg_dump --schema-only`) before applying.
- `supabase/seeds/*.sql`: historical seed/upsert batches. Several redefine `agent_upsert_facility` with differing signatures, which can create overloads if re-run. Prefer the migration's definition.

## Objects
- ENUM `industry_segment`: `IC_DESIGN, WAFER_FAB, OSAT_ATP, ATE_EQUIPMENT, MATERIALS_CHEMICALS, R_AND_D_ACADEMIA, DATA_CENTER_AI`
- ENUM `company_ownership`: `LOCAL_MNC, LOCAL_SME_STARTUP, FOREIGN_MNC`
- `semiconductor_facilities`: `location GEOGRAPHY(POINT,4326)` with a GIST index, unique `slug`
- `get_facilities_geojson()`: facility columns + `geojson` (`ST_AsGeoJSON(location)::json`). Consumed by `normalizeFacilityRow`, which also accepts `longitude`/`latitude`.
- `agent_upsert_facility(p_*)`: SECURITY DEFINER, upsert on slug, **EXECUTE granted to `service_role` only**
- `nss_news_updates`: unique `source_url`
- RLS on, with public read-only SELECT policies. Writes use the service role.

## Rules
- Changing an enum means updating `src/lib/types.ts` (`INDUSTRY_SEGMENTS` / `COMPANY_OWNERSHIPS`), `src/lib/segments.ts`, the pipeline `Literal`s, and CLAUDE.md's colour list, all together.
- Add new migrations as `supabase/migrations/NNNN_description.sql`. Never edit an applied one.
- The web app uses only the anon key, so anything it reads needs a SELECT policy.
- `CREATE OR REPLACE FUNCTION` can't change the signature or return type. `DROP FUNCTION` first, explicitly.

## Changelog
- 2026-11-29: Added the reference migration (by the rewrite). Moved seed SQL from `agents/` to `supabase/seeds/`. Restricted the upsert RPC to the service role.
- 2026-11-29: Supabase is now optional. The original project no longer resolves; the app defaults to the local JSON backend.
