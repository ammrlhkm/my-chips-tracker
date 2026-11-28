// agents/scripts/execute_gap_fill.js
const fs = require('fs');
const path = require('path');

// Load .env.local
const envPath = path.join(__dirname, '..', '..', '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [k, ...v] = trimmed.split('=');
      process.env[k.trim()] = v.join('=').trim();
    }
  });
}

global.WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

const HIGH_PRECISION_FACILITIES = [
  {
    name: "Weeroc Space Sdn Bhd",
    slug: "weeroc-space-puchong",
    parent_company: "Weeroc SAS",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "5F-01, Tower 4, PFCC, Jalan Puteri 1/2, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6171,
    latitude: 3.0251,
    description: "Fabless IC design company specialized in radiation-hardened analog and mixed-signal ASICs for space and aerospace.",
    website_url: "https://www.weeroc.com",
    year_established: 2019,
    estimated_workforce: 45,
    capabilities: ["IC_DESIGN", "rad-hard-asic", "custom-analog", "mixed-signal-ic", "aerospace-silicon"],
    is_nss_champion: false
  },
  {
    name: "SkyeChip Semi Sdn Bhd (Selangor Site)",
    slug: "skyechip-semi-selangor",
    parent_company: "SkyeChip Sdn Bhd",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "Lot No. 3F-1&2, 3rd Floor, Tower 4, @PFCC, Jalan Puteri 1/2, Bandar Puteri, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6169,
    latitude: 3.0250,
    description: "High-performance IP and ASIC design house specializing in AI accelerators and HBM3 controllers.",
    website_url: "https://www.skyechip.com",
    year_established: 2019,
    estimated_workforce: 120,
    capabilities: ["IC_DESIGN", "ASIC", "hbm3-controller", "ai-accelerator", "finfet-nodes"],
    is_nss_champion: true
  },
  {
    name: "SkyeChip Technology Sdn Bhd (Penang Site)",
    slug: "skyechip-technology-penang",
    parent_company: "SkyeChip Sdn Bhd",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "1-18-12, Suntech @ Penang Cybercity, Lintang Mayang Pasir 3, 11950 Bayan Baru, Penang",
    state: "Penang",
    industrial_zone: "Penang Cybercity",
    longitude: 100.2831,
    latitude: 5.3235,
    description: "SkyeChip Penang silicon engineering and R&D validation site.",
    website_url: "https://www.skyechip.com",
    year_established: 2021,
    estimated_workforce: 60,
    capabilities: ["IC_DESIGN", "silicon-verification", "pcie-gen6-ip", "dft-verification"],
    is_nss_champion: true
  },
  {
    name: "MaiStorage / Phison Malaysia",
    slug: "maistorage-phison-malaysia",
    parent_company: "Phison Electronics / MAI Storage",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "Selangor IC Design Park, PFCC, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6173,
    latitude: 3.0252,
    description: "Storage controller IC design, NAND flash controller architecture, and micro-SaaS storage testing.",
    website_url: "https://www.phison.com",
    year_established: 2024,
    estimated_workforce: 80,
    capabilities: ["IC_DESIGN", "nand-controller-design", "flash-memory-ic", "pcie-ssd-controller"],
    is_nss_champion: true
  },
  {
    name: "Infinecs Systems",
    slug: "infinecs-systems-penang",
    parent_company: "Infinecs Systems Sdn. Bhd.",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "Suntech @ Penang Cybercity, Lintang Mayang Pasir 3, 11950 Bayan Baru, Penang",
    state: "Penang",
    industrial_zone: "Penang Cybercity",
    longitude: 100.2833,
    latitude: 5.3237,
    description: "Turnkey ASIC development, SoC design services, and silicon verification center.",
    website_url: "https://www.infinecs.com",
    year_established: 2016,
    estimated_workforce: 120,
    capabilities: ["IC_DESIGN", "ASIC", "soc-verification", "rtl-design", "dft-verification"],
    is_nss_champion: true
  },
  {
    name: "Efinix Technology (Selangor Site)",
    slug: "efinix-technology-selangor",
    parent_company: "Efinix, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Tower 5, PFCC, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6167,
    latitude: 3.0247,
    description: "Efinix FPGA architecture and logic synthesis design office in Selangor IC Design Park.",
    website_url: "https://www.efinixinc.com",
    year_established: 2024,
    estimated_workforce: 50,
    capabilities: ["IC_DESIGN", "fpga-architecture", "logic-synthesis", "quantum-fabric"],
    is_nss_champion: true
  },
  {
    name: "Efinix Technology (Penang Site)",
    slug: "efinix-technology-penang",
    parent_company: "Efinix, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2860,
    latitude: 5.2940,
    description: "Efinix Penang programmable FPGA chip design development site.",
    website_url: "https://www.efinixinc.com",
    year_established: 2018,
    estimated_workforce: 130,
    capabilities: ["IC_DESIGN", "fpga-chip-design", "ip-core-development"],
    is_nss_champion: true
  },
  {
    name: "Cortical Labs Bio-Compute",
    slug: "cortical-labs-bio-compute-puchong",
    parent_company: "Cortical Labs",
    ownership_type: "FOREIGN_MNC",
    segment: "DATA_CENTER_AI",
    address: "PFCC Tower 4, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6175,
    latitude: 3.0255,
    description: "Synthetic neural compute architecture research and biological semiconductor lab.",
    website_url: "https://corticallabs.com",
    year_established: 2023,
    estimated_workforce: 35,
    capabilities: ["bio-compute", "bio-semiconductors", "neural-compute-architecture", "wetware-interface"],
    is_nss_champion: true
  },
  {
    name: "NSW Automation",
    slug: "nsw-automation-puchong",
    parent_company: "NSW Automation Sdn. Bhd.",
    ownership_type: "LOCAL_MNC",
    segment: "ATE_EQUIPMENT",
    address: "Jalan TPP 5, Taman Perindustrian Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Puchong Industrial Zone",
    longitude: 101.6160,
    latitude: 3.0240,
    description: "Precision sub-nano fluid micro-dispensing equipment for 3D packaging and micro-LED.",
    website_url: "https://nswautomation.com",
    year_established: 2004,
    estimated_workforce: 160,
    capabilities: ["micro-dispensing-equipment", "3d-packaging-equipment", "fluid-dispensing"],
    is_nss_champion: true
  },
  {
    name: "Dynacraft Industries",
    slug: "dynacraft-industries-penang",
    parent_company: "Dynacraft Industries Sdn. Bhd.",
    ownership_type: "LOCAL_MNC",
    segment: "MATERIALS_CHEMICALS",
    address: "Phase 2, Bayan Lepas Free Industrial Zone, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2825,
    latitude: 5.2905,
    description: "Microelectronic leadframes, IC substrates, and precision packaging materials manufacturer.",
    website_url: "https://www.dynacraft.com.my",
    year_established: 1974,
    estimated_workforce: 1400,
    capabilities: ["microelectronic-leadframes", "ic-substrates", "precision-plating"],
    is_nss_champion: true
  },
  {
    name: "Jabil Circuit (Batu Kawan)",
    slug: "jabil-circuit-batu-kawan",
    parent_company: "Jabil Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Plot 85, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4375,
    latitude: 5.2645,
    description: "Jabil Batu Kawan advanced electronic manufacturing services and packaging automation campus.",
    website_url: "https://www.jabil.com",
    year_established: 2018,
    estimated_workforce: 5000,
    capabilities: ["advanced-packaging", "smt-assembly", "optical-module-assembly"],
    is_nss_champion: true
  },
  {
    name: "Jabil Circuit (Bayan Lepas)",
    slug: "jabil-circuit-bayan-lepas",
    parent_company: "Jabil Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2855,
    latitude: 5.2925,
    description: "Jabil Bayan Lepas semiconductor module packaging and assembly facility.",
    website_url: "https://www.jabil.com",
    year_established: 1995,
    estimated_workforce: 3000,
    capabilities: ["advanced-packaging", "system-integration", "module-assembly"],
    is_nss_champion: true
  },
  {
    name: "Quest Global",
    slug: "quest-global-penang",
    parent_company: "Quest Global Services",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2880,
    latitude: 5.2960,
    description: "Semiconductor engineering services, EDA layout, and silicon verification center.",
    website_url: "https://www.quest-global.com",
    year_established: 2015,
    estimated_workforce: 250,
    capabilities: ["IC_DESIGN", "silicon-verification", "eda-layout"],
    is_nss_champion: false
  }
];

async function ingestHighPrecisionFacilities() {
  console.log(`🚀 Ingesting ${HIGH_PRECISION_FACILITIES.length} high-precision building-level sites...`);
  let count = 0;

  for (const item of HIGH_PRECISION_FACILITIES) {
    const payload = {
      p_name: item.name,
      p_slug: item.slug,
      p_parent_company: item.parent_company,
      p_ownership_type: item.ownership_type,
      p_segment: item.segment,
      p_address: item.address,
      p_state: item.state,
      p_industrial_zone: item.industrial_zone,
      p_longitude: item.longitude,
      p_latitude: item.latitude,
      p_description: item.description,
      p_website_url: item.website_url,
      p_year_established: item.year_established,
      p_estimated_workforce: item.estimated_workforce,
      p_capabilities: item.capabilities,
      p_is_nss_champion: item.is_nss_champion
    };

    const { error: rpcError } = await supabase.rpc('agent_upsert_facility', payload);

    if (!rpcError) {
      console.log(`  ✅ RPC Ingested: ${item.name} [${item.segment} - ${item.state}]`);
      count++;
      continue;
    }

    const tableRow = {
      name: item.name,
      slug: item.slug,
      parent_company: item.parent_company,
      ownership_type: item.ownership_type,
      segment: item.segment,
      address: item.address,
      state: item.state,
      industrial_zone: item.industrial_zone,
      location: `POINT(${item.longitude} ${item.latitude})`,
      description: item.description,
      website_url: item.website_url,
      year_established: item.year_established,
      estimated_workforce: item.estimated_workforce,
      capabilities: item.capabilities,
      is_nss_champion: item.is_nss_champion
    };

    const { error: dbError } = await supabase
      .from('semiconductor_facilities')
      .upsert(tableRow, { onConflict: 'slug' });

    if (!dbError) {
      console.log(`  ✅ Direct Ingested: ${item.name} [${item.segment} - ${item.state}]`);
      count++;
    } else {
      console.error(`  ❌ Failed ${item.name}: ${dbError.message}`);
    }
  }

  console.log(`\n🎉 High-Precision Migration Complete! ${count}/${HIGH_PRECISION_FACILITIES.length} sites successfully updated in Supabase.`);
}

ingestHighPrecisionFacilities();
