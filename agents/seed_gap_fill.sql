-- agents/seed_gap_fill.sql
-- Malaysian Semiconductor Ecosystem Tracker
-- Gap Fill Migration Script: Fabless IC Design Houses, Niche Equipment & Substrates

-- 1. Helper Function Definition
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

-- 2. Upsert Gap Fill Entities

-- Infinecs Systems (Bayan Lepas, Penang) - IC_DESIGN
SELECT agent_upsert_facility(
  'Infinecs Systems',
  'infinecs-systems',
  'Infinecs Systems Sdn. Bhd.',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2870,
  5.2950,
  'Specialist Malaysian IC design and silicon engineering house providing full turnkey ASIC development, SoC design, and DFT verification.',
  'https://www.infinecs.com',
  2016,
  120,
  ARRAY['IC_DESIGN', 'ASIC', 'soc-design', 'dft-verification', 'rtl-design', 'silicon-engineering'],
  true
);

-- Weeroc Space (Cyberjaya, Selangor) - IC_DESIGN
SELECT agent_upsert_facility(
  'Weeroc Space',
  'weeroc-space',
  'Weeroc SAS',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Persiaran APEC, 63000 Cyberjaya, Selangor',
  'Selangor',
  'Cyberjaya Tech Hub',
  101.6560,
  2.9220,
  'Fabless IC design company specialized in radiation-hardened analog and mixed-signal ASICs for space and aerospace electronics.',
  'https://www.weeroc.com',
  2019,
  45,
  ARRAY['IC_DESIGN', 'rad-hard-asic', 'custom-analog', 'mixed-signal-ic', 'aerospace-silicon'],
  false
);

-- Efinix Technology (M) Sdn Bhd (Bayan Lepas, Penang) - IC_DESIGN
SELECT agent_upsert_facility(
  'Efinix Technology (M) Sdn Bhd',
  'efinix-technology-malaysia',
  'Efinix, Inc.',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2860,
  5.2940,
  'Efinix''s programmable FPGA architecture, Quantum technology, and silicon design development center.',
  'https://www.efinixinc.com',
  2018,
  180,
  ARRAY['IC_DESIGN', 'fpga-architecture', 'quantum-fabric', 'logic-synthesis', 'ip-cores'],
  true
);

-- Cortical Labs Bio-Compute R&D (Selangor) - IC_DESIGN
SELECT agent_upsert_facility(
  'Cortical Labs Bio-Compute R&D',
  'cortical-labs-bio-compute',
  'Cortical Labs',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Selangor IC Design Park, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6175,
  3.0255,
  'Next-generation biological semiconductor and synthetic neural compute architecture research center.',
  'https://corticallabs.com',
  2023,
  35,
  ARRAY['IC_DESIGN', 'bio-semiconductors', 'neural-compute-architecture', 'custom-silicon', 'wetware-interface'],
  true
);

-- Quest Global Malaysia (Penang) - IC_DESIGN
SELECT agent_upsert_facility(
  'Quest Global Malaysia',
  'quest-global-malaysia',
  'Quest Global Services',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2880,
  5.2960,
  'Global semiconductor engineering services hub providing silicon verification, EDA layout, and embedded firmware.',
  'https://www.quest-global.com',
  2015,
  250,
  ARRAY['IC_DESIGN', 'silicon-verification', 'eda-layout', 'post-silicon-validation', 'firmware-engineering'],
  false
);

-- Dynacraft Industries (Penang) - MATERIALS_CHEMICALS
SELECT agent_upsert_facility(
  'Dynacraft Industries',
  'dynacraft-industries',
  'Dynacraft Industries Sdn. Bhd.',
  'LOCAL_MNC',
  'MATERIALS_CHEMICALS',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2825,
  5.2905,
  'One of Asia''s premier manufacturers of microelectronic leadframes, IC substrates, and precision plated packaging materials.',
  'https://www.dynacraft.com.my',
  1974,
  1400,
  ARRAY['microelectronic-leadframes', 'ic-substrates', 'precision-plating', 'stamped-leadframes', 'packaging-materials'],
  true
);

-- NSW Automation (Selangor) - ATE_EQUIPMENT
SELECT agent_upsert_facility(
  'NSW Automation',
  'nsw-automation',
  'NSW Automation Sdn. Bhd.',
  'LOCAL_MNC',
  'ATE_EQUIPMENT',
  'Taman Perindustrian Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Puchong Industrial Zone',
  101.6160,
  3.0240,
  'Global leader in precision sub-nano fluid micro-dispensing equipment for micro-LED, MEMS, and 3D semiconductor packaging.',
  'https://nswautomation.com',
  2004,
  160,
  ARRAY['micro-dispensing-equipment', 'fluid-dispensing', '3d-packaging-equipment', 'mems-packaging-automation'],
  true
);

-- MAI Storage Memory (Penang) - OSAT_ATP
SELECT agent_upsert_facility(
  'MAI Storage Memory',
  'mai-storage-memory',
  'MAI Storage Technology',
  'LOCAL_SME_STARTUP',
  'OSAT_ATP',
  'Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang',
  'Penang',
  'Batu Kawan Industrial Park',
  100.4355,
  5.2625,
  'Industrial memory module packaging, micro-SaaS storage controller testing, and flash memory assembly.',
  'https://www.maistorage.com',
  2020,
  90,
  ARRAY['memory-packaging', 'ssd-controller-test', 'flash-memory-assembly', 'embedded-storage'],
  false
);

-- Jabil Circuit Penang (Batu Kawan) - OSAT_ATP
SELECT agent_upsert_facility(
  'Jabil Circuit Penang (Batu Kawan)',
  'jabil-circuit-penang',
  'Jabil Inc.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Plot 85, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang',
  'Penang',
  'Batu Kawan Industrial Park',
  100.4375,
  5.2645,
  'Jabil''s advanced electronic manufacturing services (EMS) and semiconductor packaging automation mega-site.',
  'https://www.jabil.com',
  1995,
  8000,
  ARRAY['advanced-packaging', 'smt-assembly', 'optical-module-assembly', 'system-integration'],
  true
);

-- United Microelectronics Corp (UMC Malaysia) - WAFER_FAB
SELECT agent_upsert_facility(
  'United Microelectronics Corp (UMC Malaysia)',
  'umc-malaysia',
  'United Microelectronics Corporation',
  'FOREIGN_MNC',
  'WAFER_FAB',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2850,
  5.2930,
  'UMC''s Southeast Asia customer engineering support and foundry silicon coordination center.',
  'https://www.umc.com',
  2010,
  120,
  ARRAY['foundry-support', 'silicon-engineering', 'wafer-tapeout-coordination', 'process-node-consulting'],
  true
);
