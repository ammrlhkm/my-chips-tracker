-- Legacy reference only: the schema of the retired Supabase backend (removed 2026-11-29).
-- The site now reads data/*.json. Kept for anyone re-introducing a database.
-- supabase/migrations/0001_reference_schema.sql
-- Malaysian Semiconductor Ecosystem Tracker: reference schema
--
-- RECONSTRUCTED FROM APPLICATION CODE (src/lib/types.ts, src/app/api/*,
-- agents/automated_pipeline.py, supabase/seeds/*.sql). It was not dumped from
-- the live database. Diff it against the live schema (e.g. `supabase db diff`
-- or `pg_dump --schema-only`) before applying anywhere that already has data.
--
-- Written to be safe to re-run: types/tables/indexes/policies are created only
-- if missing; functions use CREATE OR REPLACE. Note that CREATE OR REPLACE
-- cannot change an existing function's return type or argument list; if the
-- live definition differs, DROP FUNCTION it first.
--
-- Out of scope here: nss_milestones (see supabase/seeds/seed_nss_progress_schema.sql).

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS postgis;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'industry_segment') THEN
        CREATE TYPE industry_segment AS ENUM (
            'IC_DESIGN',
            'WAFER_FAB',
            'OSAT_ATP',
            'ATE_EQUIPMENT',
            'MATERIALS_CHEMICALS',
            'R_AND_D_ACADEMIA',
            'DATA_CENTER_AI'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'company_ownership') THEN
        CREATE TYPE company_ownership AS ENUM (
            'LOCAL_MNC',
            'LOCAL_SME_STARTUP',
            'FOREIGN_MNC'
        );
    END IF;
END$$;

-- Older databases created the enum before DATA_CENTER_AI existed.
ALTER TYPE industry_segment ADD VALUE IF NOT EXISTS 'DATA_CENTER_AI';

-- ---------------------------------------------------------------------------
-- semiconductor_facilities
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS semiconductor_facilities (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                TEXT NOT NULL,
    slug                TEXT NOT NULL UNIQUE,
    parent_company      TEXT,
    ownership_type      company_ownership NOT NULL,
    segment             industry_segment NOT NULL,
    address             TEXT NOT NULL DEFAULT '',
    state               TEXT NOT NULL DEFAULT '',
    industrial_zone     TEXT,
    location            GEOGRAPHY(POINT, 4326) NOT NULL,
    description         TEXT,
    website_url         TEXT,
    google_maps_url     TEXT,
    year_established    INT,
    estimated_workforce INT,
    capabilities        TEXT[] NOT NULL DEFAULT '{}',
    is_nss_champion     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Columns added after the table was first created in some environments.
ALTER TABLE semiconductor_facilities ADD COLUMN IF NOT EXISTS google_maps_url TEXT;
ALTER TABLE semiconductor_facilities ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE semiconductor_facilities ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_semiconductor_facilities_location
    ON semiconductor_facilities USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_semiconductor_facilities_segment
    ON semiconductor_facilities (segment);
CREATE INDEX IF NOT EXISTS idx_semiconductor_facilities_state
    ON semiconductor_facilities (state);

-- ---------------------------------------------------------------------------
-- nss_news_updates
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS nss_news_updates (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nss_target    TEXT NOT NULL,
    date          TEXT NOT NULL,
    title         TEXT NOT NULL,
    summary       TEXT NOT NULL,
    source_name   TEXT NOT NULL,
    source_url    TEXT NOT NULL UNIQUE,
    entity_linked TEXT,
    facility_slug TEXT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_nss_news_updates_target ON nss_news_updates (nss_target);
CREATE INDEX IF NOT EXISTS idx_nss_news_updates_facility_slug ON nss_news_updates (facility_slug);

-- ---------------------------------------------------------------------------
-- Row Level Security: public read-only. Writes go through the service role
-- (which bypasses RLS) or the agent_upsert_facility RPC below.
-- ---------------------------------------------------------------------------
ALTER TABLE semiconductor_facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE nss_news_updates ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'semiconductor_facilities'
          AND policyname = 'Public read access'
    ) THEN
        CREATE POLICY "Public read access" ON semiconductor_facilities
            FOR SELECT TO anon, authenticated USING (true);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'nss_news_updates'
          AND policyname = 'Public read access'
    ) THEN
        CREATE POLICY "Public read access" ON nss_news_updates
            FOR SELECT TO anon, authenticated USING (true);
    END IF;
END$$;

-- ---------------------------------------------------------------------------
-- get_facilities_geojson(): consumed by src/app/api/facilities/route.ts.
-- Returns facility columns plus `geojson` ({"type":"Point","coordinates":[lng,lat]}).
-- SECURITY INVOKER, so the public SELECT policy applies.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_facilities_geojson()
RETURNS TABLE (
    id                  UUID,
    name                TEXT,
    slug                TEXT,
    parent_company      TEXT,
    ownership_type      company_ownership,
    segment             industry_segment,
    address             TEXT,
    state               TEXT,
    industrial_zone     TEXT,
    description         TEXT,
    website_url         TEXT,
    google_maps_url     TEXT,
    year_established    INT,
    estimated_workforce INT,
    capabilities        TEXT[],
    is_nss_champion     BOOLEAN,
    created_at          TIMESTAMPTZ,
    updated_at          TIMESTAMPTZ,
    geojson             JSON
)
LANGUAGE sql
STABLE
SET search_path = public, extensions
AS $$
    SELECT
        f.id,
        f.name,
        f.slug,
        f.parent_company,
        f.ownership_type,
        f.segment,
        f.address,
        f.state,
        f.industrial_zone,
        f.description,
        f.website_url,
        f.google_maps_url,
        f.year_established,
        f.estimated_workforce,
        f.capabilities,
        f.is_nss_champion,
        f.created_at,
        f.updated_at,
        ST_AsGeoJSON(f.location)::json AS geojson
    FROM semiconductor_facilities f
    ORDER BY f.name;
$$;

GRANT EXECUTE ON FUNCTION get_facilities_geojson() TO anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- agent_upsert_facility(): used by agents/automated_pipeline.py and the seed
-- scripts. Taken from supabase/seeds/seed_agent_upsert_facility.sql, with a
-- pinned search_path (it is SECURITY DEFINER) and execution restricted to the
-- service role so the public anon key cannot write through it.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION agent_upsert_facility(
    p_name TEXT,
    p_slug TEXT,
    p_parent_company TEXT DEFAULT NULL,
    p_ownership_type TEXT DEFAULT 'LOCAL_MNC',
    p_segment TEXT DEFAULT 'OSAT_ATP',
    p_address TEXT DEFAULT '',
    p_state TEXT DEFAULT '',
    p_industrial_zone TEXT DEFAULT NULL,
    p_longitude DOUBLE PRECISION DEFAULT 0.0,
    p_latitude DOUBLE PRECISION DEFAULT 0.0,
    p_description TEXT DEFAULT NULL,
    p_website_url TEXT DEFAULT NULL,
    p_year_established INT DEFAULT NULL,
    p_estimated_workforce INT DEFAULT NULL,
    p_capabilities TEXT[] DEFAULT '{}',
    p_is_nss_champion BOOLEAN DEFAULT FALSE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
    v_facility_id UUID;
    v_ownership company_ownership;
    v_segment_val industry_segment;
    v_geom GEOGRAPHY(POINT, 4326);
BEGIN
    -- Cast text inputs to the database ENUM types
    v_ownership := p_ownership_type::company_ownership;
    v_segment_val := p_segment::industry_segment;

    -- Build PostGIS WGS84 geography point
    v_geom := ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography;

    INSERT INTO semiconductor_facilities (
        name,
        slug,
        parent_company,
        ownership_type,
        segment,
        address,
        state,
        industrial_zone,
        location,
        description,
        website_url,
        year_established,
        estimated_workforce,
        capabilities,
        is_nss_champion,
        updated_at
    )
    VALUES (
        p_name,
        p_slug,
        p_parent_company,
        v_ownership,
        v_segment_val,
        p_address,
        p_state,
        p_industrial_zone,
        v_geom,
        p_description,
        p_website_url,
        p_year_established,
        p_estimated_workforce,
        p_capabilities,
        p_is_nss_champion,
        NOW()
    )
    ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        parent_company = COALESCE(EXCLUDED.parent_company, semiconductor_facilities.parent_company),
        ownership_type = EXCLUDED.ownership_type,
        segment = EXCLUDED.segment,
        address = EXCLUDED.address,
        state = EXCLUDED.state,
        industrial_zone = COALESCE(EXCLUDED.industrial_zone, semiconductor_facilities.industrial_zone),
        location = EXCLUDED.location,
        description = COALESCE(EXCLUDED.description, semiconductor_facilities.description),
        website_url = COALESCE(EXCLUDED.website_url, semiconductor_facilities.website_url),
        year_established = COALESCE(EXCLUDED.year_established, semiconductor_facilities.year_established),
        estimated_workforce = COALESCE(EXCLUDED.estimated_workforce, semiconductor_facilities.estimated_workforce),
        capabilities = EXCLUDED.capabilities,
        is_nss_champion = EXCLUDED.is_nss_champion,
        updated_at = NOW()
    RETURNING id INTO v_facility_id;

    RETURN v_facility_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION agent_upsert_facility(
    TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION,
    TEXT, TEXT, INT, INT, TEXT[], BOOLEAN
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION agent_upsert_facility(
    TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION,
    TEXT, TEXT, INT, INT, TEXT[], BOOLEAN
) TO service_role;
