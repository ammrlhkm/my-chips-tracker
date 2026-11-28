-- supabase/seeds/seed_agent_upsert_facility.sql
-- Malaysian Semiconductor Ecosystem Tracker
-- RPC Function: agent_upsert_facility for handling automated ingestion payload conflicts based on p_slug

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
AS $$
DECLARE
    v_facility_id UUID;
    v_ownership company_ownership;
    v_segment_val industry_segment;
    v_geom GEOGRAPHY(POINT, 4326);
BEGIN
    -- Cast text inputs to existing database ENUM types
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
