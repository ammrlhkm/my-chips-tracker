-- supabase/seeds/seed_nss_news_updates.sql
-- Malaysian Semiconductor Ecosystem Tracker
-- Schema for NSS News Updates & Policy Press Releases

CREATE TABLE IF NOT EXISTS nss_news_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nss_target TEXT NOT NULL,
    date TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    source_name TEXT NOT NULL,
    source_url TEXT NOT NULL UNIQUE,
    entity_linked TEXT,
    facility_slug TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_nss_news_updates_target ON nss_news_updates(nss_target);
