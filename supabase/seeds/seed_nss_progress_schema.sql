-- supabase/seeds/seed_nss_progress_schema.sql
-- Malaysian Semiconductor Ecosystem Tracker
-- National Semiconductor Strategy (NSS) Progress & Policy Milestones Schema Migration

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nss_pillar') THEN
        CREATE TYPE nss_pillar AS ENUM (
            'TALENT_DEVELOPMENT',
            'FRONT_END_FABS',
            'ADVANCED_PACKAGING',
            'LOCAL_DESIGN_CHAMPIONS',
            'EQUIPMENT_SUPPLY_CHAIN'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'nss_status') THEN
        CREATE TYPE nss_status AS ENUM (
            'PLANNED',
            'IN_PROGRESS',
            'ACHIEVED',
            'BEHIND_SCHEDULE'
        );
    END IF;
END$$;

CREATE TABLE IF NOT EXISTS nss_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facility_id UUID REFERENCES semiconductor_facilities(id) ON DELETE SET NULL,
    facility_slug TEXT,
    initiative_name TEXT NOT NULL,
    pillar nss_pillar NOT NULL,
    target_objective TEXT NOT NULL,
    current_progress TEXT NOT NULL,
    status nss_status NOT NULL DEFAULT 'IN_PROGRESS',
    source_document TEXT NOT NULL,
    source_url TEXT,
    last_updated TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_facility_initiative UNIQUE (facility_slug, initiative_name)
);

CREATE INDEX IF NOT EXISTS idx_nss_milestones_pillar ON nss_milestones(pillar);
CREATE INDEX IF NOT EXISTS idx_nss_milestones_facility_slug ON nss_milestones(facility_slug);

INSERT INTO nss_milestones (facility_slug, initiative_name, pillar, target_objective, current_progress, status, source_document, source_url)
VALUES
(
    'infineon-technologies-kulim-fab3',
    'NSS Phase 1 Target: World Largest SiC Power Fab',
    'FRONT_END_FABS',
    'Establish Kulim as global 200mm/300mm Silicon Carbide (SiC) & GaN mega-fab hub with €5B investment target.',
    'Module 1 200mm SiC cleanroom operational; Module 2 construction active.',
    'ACHIEVED',
    'National Semiconductor Strategy Launch (May 2024)',
    'https://www.mida.gov.my/media-release/infineon-builds-the-worlds-largest-200mm-silicon-carbide-power-fab-in-kulim-malaysia/'
),
(
    'intel-batu-kawan-km9',
    'NSS Phase 2 Target: Advanced 3D Foveros Packaging',
    'ADVANCED_PACKAGING',
    'Commission Intel KM9 $7B mega-site for next-gen 3D disaggregated chiplet packaging & die bonding.',
    'Tool installation and cleanroom qualification completed in Batu Kawan.',
    'IN_PROGRESS',
    'MIDA E&E Industrial Report 2024',
    'https://www.mida.gov.my/industries/manufacturing/electrical-and-electronics/'
),
(
    'selangor-ic-design-park-hub',
    'NSS Phase 1 Target: Southeast Asia Largest IC Design Hub',
    'LOCAL_DESIGN_CHAMPIONS',
    'Establish 10 local IC design champions with RM1B+ market valuation and 300+ fabless engineers.',
    'PFCC Puchong Park 1 fully leased to 12 fabless teams; EDA server farm operational.',
    'ACHIEVED',
    'Selangor Information Technology & Digital Economy Corporation (SIDEC)',
    'https://myicpark.com'
),
(
    'skyechip-semi-selangor',
    'NSS Target: Home-grown HBM3 & AI Accelerator IP',
    'LOCAL_DESIGN_CHAMPIONS',
    'Tape-out 4nm/5nm HBM3 memory controller & AI accelerator silicon IP for global cloud OEMs.',
    'Successful silicon validation on 5nm FinFET process node.',
    'ACHIEVED',
    'MIDA High-Tech Investment Release',
    'https://www.skyechip.com'
),
(
    'mimos-berhad-national-wafer-fab',
    'NSS Target 60k Skilled Engineers Training Engine',
    'TALENT_DEVELOPMENT',
    'Train 60,000 high-skilled Malaysian semiconductor engineers, IC designers, and fab technicians by 2030.',
    '12,500 engineers and graduates trained through Academy in Industry & MIMOS semiconductor courses.',
    'IN_PROGRESS',
    'Ministry of Economy & MITI Strategy Roadmap',
    'https://www.miti.gov.my'
),
(
    'silterra-malaysia',
    'NSS Target: 200mm Foundries MEMS & Silicon Photonics Expansion',
    'FRONT_END_FABS',
    'Expand 200mm specialty foundry capacity for automotive MEMS, CMOS image sensors, and BCD process.',
    'RM645M capital expenditure expansion active for high-voltage automotive nodes.',
    'IN_PROGRESS',
    'Khazanah & DNeX Annual Strategy Report',
    'https://www.silterra.com'
),
(
    'pentamaster-corporation-berhad',
    'NSS Target: ATE & Test Equipment Supply Chain Autonomy',
    'EQUIPMENT_SUPPLY_CHAIN',
    'Localize 40%+ of semiconductor ATE test handlers, optical vision inspection, and burn-in hardware.',
    'Exporting SiC power semiconductor ATE testers to US, Europe, and China OEMs.',
    'ACHIEVED',
    'MSIA Industry Report 2024',
    'https://msia.org.my'
),
(
    'nsw-automation-puchong',
    'NSS Target: Sub-Nano Fluid Dispensing Packaging Leadership',
    'EQUIPMENT_SUPPLY_CHAIN',
    'Supply 3D packaging sub-nano fluid micro-dispensing equipment for micro-LED & SiP packaging.',
    'Global supplier of ultra-high precision dispensing equipment for advanced packaging.',
    'ACHIEVED',
    'MIDA E&E Progress Report',
    'https://nswautomation.com'
)
ON CONFLICT (facility_slug, initiative_name) DO UPDATE SET
    target_objective = EXCLUDED.target_objective,
    current_progress = EXCLUDED.current_progress,
    status = EXCLUDED.status,
    source_document = EXCLUDED.source_document,
    source_url = EXCLUDED.source_url,
    last_updated = NOW();
