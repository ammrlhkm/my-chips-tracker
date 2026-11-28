-- supabase/seeds/seed_community_enrichment.sql
-- Malaysian Semiconductor Ecosystem Tracker
-- Community & Industry Enrichment Seed Migration Script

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

-- 2. Upsert Enrichment Entities

-- Renesas Semiconductor KL (Relocated to Telok Panglima Garang, Selangor)
SELECT agent_upsert_facility(
  'Renesas Semiconductor KL',
  'renesas-semiconductor-kl',
  'Renesas Electronics Corporation',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Telok Panglima Garang Industrial Estate, 42500 Telok Panglima Garang, Selangor',
  'Selangor',
  'Telok Panglima Garang Industrial Estate',
  101.4650,
  2.9120,
  'Renesas'' microcontroller and automotive semiconductor packaging and testing plant in Telok Panglima Garang.',
  'https://www.renesas.com',
  1974,
  2500,
  ARRAY['microcontroller-assembly', 'automotive-testing', 'qfn-packaging', 'wafer-sorting'],
  true
);

-- Renesas Semiconductor Design Penang (IC_DESIGN)
SELECT agent_upsert_facility(
  'Renesas Semiconductor Design Penang',
  'renesas-semiconductor-design-penang',
  'Renesas Electronics Corporation',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2860,
  5.2945,
  'Renesas'' specialist IC design center focusing on automotive SOC design, MCU IP, and analog IC layout.',
  'https://www.renesas.com',
  1998,
  450,
  ARRAY['IC_DESIGN', 'ASIC', 'RTL-verification', 'automotive-mcu-design', 'custom-analog'],
  true
);

-- Renesas Semiconductor Kulim (WAFER_FAB)
SELECT agent_upsert_facility(
  'Renesas Semiconductor Kulim',
  'renesas-semiconductor-kulim',
  'Renesas Electronics Corporation',
  'FOREIGN_MNC',
  'WAFER_FAB',
  'Kulim Hi-Tech Park, 09000 Kulim, Kedah',
  'Kedah',
  'Kulim Hi-Tech Park',
  100.5900,
  5.4230,
  'Renesas'' power semiconductor and microcontroller wafer fabrication site in Kulim.',
  'https://www.renesas.com',
  2004,
  1200,
  ARRAY['200mm-wafer', 'power-semiconductors', 'automotive-mcu-fab', 'cleanroom-processing'],
  true
);

-- Heraeus Materials Malaysia (Muar / Johor)
SELECT agent_upsert_facility(
  'Heraeus Materials Malaysia',
  'heraeus-materials-malaysia',
  'Heraeus Holding GmbH',
  'FOREIGN_MNC',
  'MATERIALS_CHEMICALS',
  'Tanjung Agas Industrial Complex, 84000 Muar, Johor',
  'Johor',
  'Tanjung Agas Industrial Complex',
  102.5690,
  2.0580,
  'Heraeus'' high-purity semiconductor bonding wire, solder paste, and packaging materials plant.',
  'https://www.heraeus.com',
  1995,
  850,
  ARRAY['bonding-wire', 'solder-paste', 'semiconductor-packaging-materials', 'precious-metal-alloys'],
  true
);

-- Hoya Electronics Malaysia (Kulim)
SELECT agent_upsert_facility(
  'Hoya Electronics Malaysia',
  'hoya-electronics-malaysia',
  'Hoya Corporation',
  'FOREIGN_MNC',
  'MATERIALS_CHEMICALS',
  'Kulim Hi-Tech Park, Phase 2, 09000 Kulim, Kedah',
  'Kedah',
  'Kulim Hi-Tech Park',
  100.5860,
  5.4250,
  'Hoya''s key manufacturing site for advanced EUV photomask blanks and optical glass substrates for lithography.',
  'https://www.hoya.com',
  2005,
  900,
  ARRAY['euv-photomask-blanks', 'lithography-glass', 'semiconductor-substrates', 'ultra-clean-processing'],
  true
);

-- Vishay Semiconductor Melaka
SELECT agent_upsert_facility(
  'Vishay Semiconductor Malaysia',
  'vishay-semiconductor-malaysia',
  'Vishay Intertechnology, Inc.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Batu Berendam Free Trade Zone, 75350 Melaka',
  'Melaka',
  'Batu Berendam Free Trade Zone',
  102.2505,
  2.2475,
  'Vishay''s assembly and testing plant for discrete semiconductors, power diodes, and optoelectronics.',
  'https://www.vishay.com',
  1987,
  1800,
  ARRAY['discrete-semiconductors', 'power-diodes', 'optoelectronics-assembly', 'leadframe-packaging'],
  false
);

-- ATX Semiconductor Melaka
SELECT agent_upsert_facility(
  'ATX Semiconductor Malaysia',
  'atx-semiconductor-malaysia',
  'ATX Semiconductor Group',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Batu Berendam Free Trade Zone, 75350 Melaka',
  'Melaka',
  'Batu Berendam Free Trade Zone',
  102.2535,
  2.2465,
  'Turnkey OSAT IC testing and advanced packaging provider in Melaka.',
  'https://www.atxsemi.com',
  2001,
  1200,
  ARRAY['ic-testing', 'qfn-packaging', 'bga-assembly', 'wafer-probing'],
  false
);

-- Wolfspeed Malaysia (Ipoh, Perak)
SELECT agent_upsert_facility(
  'Wolfspeed Malaysia',
  'wolfspeed-malaysia',
  'Wolfspeed, Inc.',
  'FOREIGN_MNC',
  'MATERIALS_CHEMICALS',
  'Taman Meru Industrial Estate, Jelapang, 30020 Ipoh, Perak',
  'Perak',
  'Taman Meru Industrial Estate',
  101.0680,
  4.6430,
  'Wolfspeed''s power semiconductor materials and Silicon Carbide (SiC) wafer substrate processing site in Ipoh.',
  'https://www.wolfspeed.com',
  2019,
  650,
  ARRAY['sic-substrates', 'wide-bandgap-materials', 'wafer-dicing', 'crystal-processing'],
  true
);

-- Analog Devices Malaysia (Penang)
SELECT agent_upsert_facility(
  'Analog Devices Malaysia',
  'analog-devices-malaysia',
  'Analog Devices, Inc. (ADI)',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2875,
  5.2935,
  'Analog Devices'' integrated IC design center and precision signal chain product development hub.',
  'https://www.analog.com',
  1994,
  800,
  ARRAY['IC_DESIGN', 'custom-analog', 'signal-chain-design', 'mixed-signal-asic', 'post-silicon-testing'],
  true
);

-- Lumileds Malaysia (Penang)
SELECT agent_upsert_facility(
  'Lumileds Malaysia',
  'lumileds-malaysia',
  'Lumileds Holding B.V.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2835,
  5.2915,
  'Lumileds'' high-power LED and automotive optoelectronic LED packaging and testing center.',
  'https://www.lumileds.com',
  1999,
  2400,
  ARRAY['automotive-led-packaging', 'high-power-led', 'wafer-dicing', 'color-binning'],
  true
);

-- Western Digital / SanDisk Penang
SELECT agent_upsert_facility(
  'Western Digital (SanDisk) Penang',
  'western-digital-sandisk-penang',
  'Western Digital Corporation',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang',
  'Penang',
  'Batu Kawan Industrial Park',
  100.4340,
  5.2635,
  'Western Digital''s advanced flash memory packaging and smart lightsout SSD test facility.',
  'https://www.westerndigital.com',
  2011,
  5500,
  ARRAY['flash-memory-packaging', 'ssd-assembly', 'high-volume-testing', 'smart-factory-automation'],
  true
);

-- Altera / Intel Programmable Solutions Group (Penang FPGA Design)
SELECT agent_upsert_facility(
  'Altera (Intel PSG) Malaysia',
  'altera-intel-psg-malaysia',
  'Altera Corporation / Intel',
  'FOREIGN_MNC',
  'IC_DESIGN',
  'Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang',
  'Penang',
  'Bayan Lepas Free Industrial Zone',
  100.2865,
  5.2955,
  'Altera''s dedicated FPGA chip design, IP core development, and Quartus synthesis software design center.',
  'https://www.altera.com',
  1995,
  1200,
  ARRAY['IC_DESIGN', 'fpga-design', 'RTL-verification', 'physical-design', 'ip-core-development'],
  true
);

-- Amkor Technology Selangor
SELECT agent_upsert_facility(
  'Amkor Technology Selangor',
  'amkor-technology-selangor',
  'Amkor Technology Inc.',
  'FOREIGN_MNC',
  'OSAT_ATP',
  'Telok Panglima Garang Industrial Estate, 42500 Telok Panglima Garang, Selangor',
  'Selangor',
  'Telok Panglima Garang Industrial Estate',
  101.4680,
  2.9150,
  'Amkor''s advanced IC packaging and system-in-package (SiP) manufacturing plant in Selangor.',
  'https://www.amkor.com',
  2018,
  1800,
  ARRAY['system-in-package', 'leadframe-packaging', 'bga-assembly', 'wafer-probing'],
  true
);

-- Oppstar Technology (Expanded IC Design Tagging)
SELECT agent_upsert_facility(
  'Oppstar Technology',
  'oppstar-technology',
  'Oppstar Berhad',
  'LOCAL_MNC',
  'IC_DESIGN',
  'Selangor IC Design Park 1, Bandar Puteri Puchong, 47100 Puchong, Selangor',
  'Selangor',
  'Selangor IC Design Park',
  101.6180,
  3.0260,
  'Premier Malaysian IC design house specializing in advanced node physical design, turnkey ASIC layout, and DFI verification.',
  'https://www.oppstar.com.my',
  2014,
  320,
  ARRAY['IC_DESIGN', 'ASIC', 'physical-design', 'DFI', 'custom-analog', 'RTL-verification', 'finfet-nodes'],
  true
);
