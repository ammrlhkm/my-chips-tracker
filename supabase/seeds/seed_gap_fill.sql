-- supabase/seeds/seed_gap_fill.sql
-- Malaysian Semiconductor Ecosystem Tracker
-- High-Precision Site Multi-Subsidiary Migration Script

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

-- 2. High-Precision Physical Sites Ingestion

-- Weeroc Space Sdn Bhd (Puchong, Selangor)
SELECT agent_upsert_facility(
  'Weeroc Space Sdn Bhd',
  'weeroc-space-puchong',
  'Weeroc SAS',
  'FOREIGN_MNC',
  'IC_DESIGN',
  '5F-01, Tower 4, PFCC, Jalan Puteri 1/2, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6171,
  3.0251,
  'Fabless IC design company specialized in radiation-hardened analog and mixed-signal ASICs for space and aerospace.',
  'https://www.weeroc.com',
  2019,
  45,
  ARRAY['IC_DESIGN', 'rad-hard-asic', 'custom-analog', 'mixed-signal-ic', 'aerospace-silicon'],
  false
);

-- SkyeChip Semi Sdn Bhd (Selangor Site)
SELECT agent_upsert_facility(
  'SkyeChip Semi Sdn Bhd (Selangor Site)',
  'skyechip-semi-selangor',
  'SkyeChip Sdn Bhd',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  'Lot No. 3F-1&2, 3rd Floor, Tower 4, @PFCC, Jalan Puteri 1/2, Bandar Puteri, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6169,
  3.0250,
  'High-performance IP and ASIC design house specializing in AI accelerators and HBM3 controllers.',
  'https://www.skyechip.com',
  2019,
  120,
  ARRAY['IC_DESIGN', 'ASIC', 'hbm3-controller', 'ai-accelerator', 'finfet-nodes'],
  true
);

-- SkyeChip Technology Sdn Bhd (Penang Site)
SELECT agent_upsert_facility(
  'SkyeChip Technology Sdn Bhd (Penang Site)',
  'skyechip-technology-penang',
  'SkyeChip Sdn Bhd',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  '1-18-12, Suntech @ Penang Cybercity, Lintang Mayang Pasir 3, 11950 Bayan Baru, Penang',
  'Penang',
  'Penang Cybercity',
  100.2831,
  5.3235,
  'SkyeChip Penang silicon engineering and R&D validation site.',
  'https://www.skyechip.com',
  2021,
  60,
  ARRAY['IC_DESIGN', 'silicon-verification', 'pcie-gen6-ip', 'dft-verification'],
  true
);

-- MaiStorage / Phison Malaysia (Selangor)
SELECT agent_upsert_facility(
  'MaiStorage / Phison Malaysia',
  'maistorage-phison-malaysia',
  'Phison Electronics / MAI Storage',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  'Selangor IC Design Park, PFCC, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6173,
  3.0252,
  'Storage controller IC design, NAND flash controller architecture, and micro-SaaS storage testing.',
  'https://www.phison.com',
  2024,
  80,
  ARRAY['IC_DESIGN', 'nand-controller-design', 'flash-memory-ic', 'pcie-ssd-controller'],
  true
);

-- Infinecs Systems (Penang)
SELECT agent_upsert_facility(
  'Infinecs Systems',
  'infinecs-systems-penang',
  'Infinecs Systems Sdn. Bhd.',
  'LOCAL_SME_STARTUP',
  'IC_DESIGN',
  'Suntech @ Penang Cybercity, Lintang Mayang Pasir 3, 11950 Bayan Baru, Penang',
  'Penang',
  'Penang Cybercity',
  100.2833,
  5.3237,
  'Turnkey ASIC development, SoC design services, and silicon verification center.',
  'https://www.infinecs.com',
  2016,
  120,
  ARRAY['IC_DESIGN', 'ASIC', 'soc-verification', 'rtl-design', 'dft-verification'],
  true
);

-- Efinix Technology (Selangor Site)
SELECT agent_upsert_facility(
  'Efinix Technology (Selangor Site)',
  'efinix-technology-selangor',
  'Efinix, Inc.',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Tower 5, PFCC, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6167,
  3.0247,
  'Efinix FPGA architecture and logic synthesis design office in Selangor IC Design Park.',
  'https://www.efinixinc.com',
  2024,
  50,
  ARRAY['IC_DESIGN', 'fpga-architecture', 'logic-synthesis', 'quantum-fabric'],
  true
);

-- Efinix Technology (Penang Site)
SELECT agent_upsert_facility(
  'Efinix Technology (Penang Site)',
  'efinix-technology-penang',
  'Efinix, Inc.',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2860,
  5.2940,
  'Efinix Penang programmable FPGA chip design development site.',
  'https://www.efinixinc.com',
  2018,
  130,
  ARRAY['IC_DESIGN', 'fpga-chip-design', 'ip-core-development'],
  true
);

-- Cortical Labs Bio-Compute
SELECT agent_upsert_facility(
  'Cortical Labs Bio-Compute',
  'cortical-labs-bio-compute-puchong',
  'Cortical Labs',
  'FOREIGN_MNC',
  'DATA_CENTER_AI',
  'PFCC Tower 4, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6175,
  3.0255,
  'Synthetic neural compute architecture research and biological semiconductor lab.',
  'https://corticallabs.com',
  2023,
  35,
  ARRAY['bio-compute', 'bio-semiconductors', 'neural-compute-architecture', 'wetware-interface'],
  true
);

-- NSW Automation
SELECT agent_upsert_facility(
  'NSW Automation',
  'nsw-automation-puchong',
  'NSW Automation Sdn. Bhd.',
  'LOCAL_MNC',
  'ATE_EQUIPMENT',
  'Jalan TPP 5, Taman Perindustrian Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Puchong Industrial Zone',
  101.6160,
  3.0240,
  'Precision sub-nano fluid micro-dispensing equipment for 3D packaging and micro-LED.',
  'https://nswautomation.com',
  2004,
  160,
  ARRAY['micro-dispensing-equipment', '3d-packaging-equipment', 'fluid-dispensing'],
  true
);

-- Dynacraft Industries
SELECT agent_upsert_facility(
  'Dynacraft Industries',
  'dynacraft-industries-penang',
  'Dynacraft Industries Sdn. Bhd.',
  'LOCAL_MNC',
  'MATERIALS_CHEMICALS',
  'Phase 2, Bayan Lepas Free Industrial Zone, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2825,
  5.2905,
  'Microelectronic leadframes, IC substrates, and precision packaging materials manufacturer.',
  'https://www.dynacraft.com.my',
  1974,
  1400,
  ARRAY['microelectronic-leadframes', 'ic-substrates', 'precision-plating'],
  true
);

-- Jabil Circuit (Batu Kawan)
SELECT agent_upsert_facility(
  'Jabil Circuit (Batu Kawan)',
  'jabil-circuit-batu-kawan',
  'Jabil Inc.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Plot 85, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang',
  'Penang',
  'Batu Kawan Industrial Park',
  100.4375,
  5.2645,
  'Jabil Batu Kawan advanced electronic manufacturing services and packaging automation campus.',
  'https://www.jabil.com',
  2018,
  5000,
  ARRAY['advanced-packaging', 'smt-assembly', 'optical-module-assembly'],
  true
);

-- Jabil Circuit (Bayan Lepas)
SELECT agent_upsert_facility(
  'Jabil Circuit (Bayan Lepas)',
  'jabil-circuit-bayan-lepas',
  'Jabil Inc.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Bayan Lepas Free Industrial Zone Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2855,
  5.2925,
  'Jabil Bayan Lepas semiconductor module packaging and assembly facility.',
  'https://www.jabil.com',
  1995,
  3000,
  ARRAY['advanced-packaging', 'system-integration', 'module-assembly'],
  true
);

-- Quest Global
SELECT agent_upsert_facility(
  'Quest Global',
  'quest-global-penang',
  'Quest Global Services',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2880,
  5.2960,
  'Semiconductor engineering services, EDA layout, and silicon verification center.',
  'https://www.quest-global.com',
  2015,
  250,
  ARRAY['IC_DESIGN', 'silicon-verification', 'eda-layout'],
  false
);
