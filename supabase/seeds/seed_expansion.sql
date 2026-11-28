-- supabase/seeds/seed_expansion.sql
-- Malaysian Semiconductor Ecosystem Tracker
-- Expanded Seed File: 15 Major Malaysian Semiconductor Facilities

-- 1. Helper function for upserting semiconductor facilities
CREATE OR REPLACE FUNCTION agent_upsert_facility(
  p_name text,
  p_slug text,
  p_parent_company text,
  p_ownership_type company_ownership,
  p_segment industry_segment,
  p_address text,
  p_state text,
  p_industrial_zone text,
  p_longitude numeric,
  p_latitude numeric,
  p_description text DEFAULT NULL,
  p_website_url text DEFAULT NULL,
  p_year_established integer DEFAULT NULL,
  p_estimated_workforce integer DEFAULT NULL,
  p_capabilities text[] DEFAULT '{}',
  p_is_nss_champion boolean DEFAULT false
) RETURNS uuid AS $$
DECLARE
  v_id uuid;
BEGIN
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
    is_nss_champion
  ) VALUES (
    p_name,
    p_slug,
    p_parent_company,
    p_ownership_type,
    p_segment,
    p_address,
    p_state,
    p_industrial_zone,
    ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography,
    p_description,
    p_website_url,
    p_year_established,
    p_estimated_workforce,
    p_capabilities,
    p_is_nss_champion
  )
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    parent_company = EXCLUDED.parent_company,
    ownership_type = EXCLUDED.ownership_type,
    segment = EXCLUDED.segment,
    address = EXCLUDED.address,
    state = EXCLUDED.state,
    industrial_zone = EXCLUDED.industrial_zone,
    location = EXCLUDED.location,
    description = EXCLUDED.description,
    website_url = EXCLUDED.website_url,
    year_established = EXCLUDED.year_established,
    estimated_workforce = EXCLUDED.estimated_workforce,
    capabilities = EXCLUDED.capabilities,
    is_nss_champion = EXCLUDED.is_nss_champion
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql;

-- 2. Execute agent_upsert_facility() for 15 Major Malaysian Facilities

-- Facility 1: Intel Technology Penang (Penang - Bayan Lepas)
SELECT agent_upsert_facility(
  'Intel Technology Penang',
  'intel-technology-penang',
  'Intel Corporation',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2859,
  5.2923,
  'Intel''s landmark advanced packaging (Foveros 3D) and high-volume test facility in Penang.',
  'https://www.intel.com',
  1972,
  14000,
  ARRAY['advanced-packaging', 'foveros-3d', 'chiplet-assembly', 'silicon-testing', 'system-in-package'],
  true
);

-- Facility 2: Micron Memory Malaysia (Penang - Batu Kawan)
SELECT agent_upsert_facility(
  'Micron Memory Malaysia',
  'micron-memory-malaysia',
  'Micron Technology, Inc.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Plot 100, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang',
  'Penang',
  'Batu Kawan Industrial Park',
  100.4380,
  5.2630,
  'State-of-the-art NAND memory assembly and high-density SSD testing center in Batu Kawan.',
  'https://www.micron.com',
  2018,
  4000,
  ARRAY['nand-flash-assembly', 'memory-testing', 'ssd-manufacturing', 'high-density-packaging'],
  true
);

-- Facility 3: Keysight Technologies Malaysia (Penang - Bayan Lepas)
SELECT agent_upsert_facility(
  'Keysight Technologies Malaysia',
  'keysight-technologies-malaysia',
  'Keysight Technologies',
  'FOREIGN_MNC',
  'ATE_EQUIPMENT',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2885,
  5.2980,
  'Global electronic test & measurement hardware R&D and semiconductor ATE instrumentation facility.',
  'https://www.keysight.com',
  1972,
  3000,
  ARRAY['ate-hardware', 'rf-testing', 'semiconductor-parametric-test', 'signal-analyzers'],
  true
);

-- Facility 4: Pentamaster Corporation Berhad (Penang - Bayan Lepas)
SELECT agent_upsert_facility(
  'Pentamaster Corporation Berhad',
  'pentamaster-corporation-berhad',
  'Pentamaster Corporation',
  'LOCAL_MNC',
  'ATE_EQUIPMENT',
  'Plot 18 & 19, Technoplex, Medan Bayan Lepas, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2780,
  5.2950,
  'Leading Malaysian home-grown automated test equipment (ATE) and factory automation solutions provider.',
  'https://www.pentamaster.com.my',
  1995,
  1200,
  ARRAY['optical-sensor-test', 'wafer-level-burn-in', 'si-carbide-test', 'automated-material-handling'],
  true
);

-- Facility 5: ASE Electronics Malaysia (Penang - Bayan Lepas)
SELECT agent_upsert_facility(
  'ASE Electronics Malaysia',
  'ase-electronics-malaysia',
  'ASE Technology Holding Co.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Bayan Lepas Free Industrial Zone, Phase 4, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2810,
  5.2890,
  'Turnkey OSAT IC assembly and semiconductor packaging provider for global fabless OEMs.',
  'https://www.aseglobal.com',
  1991,
  3200,
  ARRAY['leadframe-packaging', 'flip-chip-bga', 'copper-wire-bonding', 'automotive-testing'],
  false
);

-- Facility 6: Skylain Microelectronics (Selangor - Puchong)
SELECT agent_upsert_facility(
  'Skylain Microelectronics',
  'skylain-microelectronics',
  'Skylain Group',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  'Selangor IC Design Park, PFCC Tower, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6163,
  3.0256,
  'Specialist fabless chip design house focused on analog power management ICs and IoT edge silicon.',
  'https://www.skylain.com',
  2023,
  80,
  ARRAY['power-management-ic', 'analog-design', 'eda-synthesis', 'mixed-signal-asic'],
  false
);

-- Facility 7: SilTerra Malaysia (Kedah - Kulim Hi-Tech Park)
SELECT agent_upsert_facility(
  'SilTerra Malaysia',
  'silterra-malaysia',
  'DNeX (Dagang NeXchange Berhad)',
  'LOCAL_MNC',
  'WAFER_FAB',
  'Kulim Hi-Tech Park, 09000 Kulim, Kedah',
  'Kedah',
  'Kulim Hi-Tech Park',
  100.5847,
  5.4262,
  'Malaysia''s flagship 200mm pure-play wafer foundry manufacturing MEMS, CMOS, and BCD technologies.',
  'https://www.silterra.com',
  1995,
  1500,
  ARRAY['200mm-wafer', 'mems', 'silicon-photonics', 'bcd-process', 'cmos-image-sensor'],
  true
);

-- Facility 8: Fuji Electric Semiconductor Malaysia (Kedah - Kulim Hi-Tech Park)
SELECT agent_upsert_facility(
  'Fuji Electric Semiconductor Malaysia',
  'fuji-electric-semiconductor-malaysia',
  'Fuji Electric Co., Ltd.',
  'FOREIGN_MNC',
  'WAFER_FAB',
  'Kulim Hi-Tech Park, Phase 3, 09000 Kulim, Kedah',
  'Kedah',
  'Kulim Hi-Tech Park',
  100.5910,
  5.4310,
  'Front-end power semiconductor wafer fabrication plant manufacturing IGBTs and SiC devices for EV applications.',
  'https://www.fujielectric.com',
  1998,
  2200,
  ARRAY['power-semiconductors', 'igbt-fabrication', 'sic-devices', 'automotive-wafer-fab'],
  true
);

-- Facility 9: ams OSRAM Opto Semiconductors (Kedah - Kulim Hi-Tech Park)
SELECT agent_upsert_facility(
  'ams OSRAM Opto Semiconductors',
  'ams-osram-opto-semiconductors',
  'ams OSRAM AG',
  'FOREIGN_MNC',
  'WAFER_FAB',
  'Kulim Hi-Tech Park, Phase 1, 09000 Kulim, Kedah',
  'Kedah',
  'Kulim Hi-Tech Park',
  100.5980,
  5.4190,
  'Advanced 200mm LED and micro-LED optoelectronic semiconductor wafer fabrication facility.',
  'https://ams-osram.com',
  2017,
  5000,
  ARRAY['optoelectronics', 'micro-led-fab', 'gan-on-si', 'sensor-wafer-processing'],
  true
);

-- Facility 10: Selangor IC Design Park Hub (Selangor - Puchong)
SELECT agent_upsert_facility(
  'Selangor IC Design Park Hub',
  'selangor-ic-design-park-hub',
  'SIDEC',
  'LOCAL_MNC',
  'IC_DESIGN',
  'Tower 4, PFCC, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6171,
  3.0251,
  'Southeast Asia''s premier IC design hub enabling local fabless teams with world-class EDA tools and MPW shuttles.',
  'https://www.sidec.com.my',
  2024,
  500,
  ARRAY['asic-design', 'ip-core-licensing', 'eda-tools-server-farm', 'mpw-shuttle-coordination'],
  true
);

-- Facility 11: SkyeChip (Selangor - Cyberjaya)
SELECT agent_upsert_facility(
  'SkyeChip Sdn. Bhd.',
  'skyechip-sdn-bhd',
  'SkyeChip',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  'Persiaran APEC, 63000 Cyberjaya, Selangor',
  'Selangor',
  'Cyberjaya Tech Hub',
  101.6558,
  2.9213,
  'High-performance IP and ASIC silicon design house specializing in AI accelerator controllers and HBM3 interface IP.',
  'https://www.skyechip.com',
  2019,
  150,
  ARRAY['hbm3-controller', 'ai-accelerator-asic', 'pcie-gen6-ip', 'finfet-design-nodes'],
  true
);

-- Facility 12: Great Asic Technology (Selangor - Puchong)
SELECT agent_upsert_facility(
  'Great Asic Technology',
  'great-asic-technology',
  'Great Asic',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  'PFCC Tower 5, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6168,
  3.0248,
  'Turnkey ASIC physical design, layout verification, and advanced node tape-out services center.',
  'https://www.greatasic.com',
  2021,
  60,
  ARRAY['turnkey-asic', 'backend-physical-design', 'dft-verification', 'tape-out-services'],
  false
);

-- Facility 13: X-FAB Sarawak Kuching Expansion (Sarawak - Kuching)
SELECT agent_upsert_facility(
  'X-FAB Sarawak (Kuching Expansion)',
  'x-fab-sarawak-kuching-expansion',
  'X-FAB Silicon Foundries',
  'FOREIGN_MNC',
  'WAFER_FAB',
  '1, Sama Jaya Free Industrial Zone, 93350 Kuching, Sarawak',
  'Sarawak',
  'Sama Jaya Free Industrial Zone',
  110.3995,
  1.5204,
  'Analog/mixed-signal 200mm foundry expansion delivering automotive and medical MEMS sensors.',
  'https://www.xfab.com',
  2006,
  1400,
  ARRAY['200mm-wafer', 'automotive-mems', 'cmos-mixed-signal', 'high-voltage-silicon'],
  true
);

-- Facility 14: Inari Amertron Berhad (Penang - Bayan Lepas)
SELECT agent_upsert_facility(
  'Inari Amertron Berhad',
  'inari-amertron-berhad',
  'Inari Amertron',
  'LOCAL_MNC',
  'OSAT_ATP',
  'Plot 87, Hilir Sungai Kluang 4, Bayan Lepas FIZ Phase 4, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2795,
  5.2865,
  'Malaysia''s largest OSAT provider specialized in RF transceivers, optocouplers, and fiber optic modules.',
  'https://www.inarigroup.com',
  2006,
  6000,
  ARRAY['rf-system-in-package', 'si-testing', 'optocoupler-assembly', 'wafer-bumping'],
  true
);

-- Facility 15: Infineon Technologies Kulim (Kedah - Kulim Hi-Tech Park)
SELECT agent_upsert_facility(
  'Infineon Technologies Kulim',
  'infineon-technologies-kulim',
  'Infineon Technologies AG',
  'FOREIGN_MNC',
  'WAFER_FAB',
  'Kulim Hi-Tech Park, Phase 2, 09000 Kulim, Kedah',
  'Kedah',
  'Kulim Hi-Tech Park',
  100.5890,
  5.4215,
  'World''s largest 200mm/300mm Silicon Carbide (SiC) and Gallium Nitride (GaN) power semiconductor fab.',
  'https://www.infineon.com',
  2006,
  4500,
  ARRAY['sic-wafer-fab', 'gan-power-semi', '300mm-wafer', 'automotive-power-silicon'],
  true
);
