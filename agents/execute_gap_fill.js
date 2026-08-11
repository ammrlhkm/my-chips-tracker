// agents/execute_gap_fill.js
const fs = require('fs');
const path = require('path');

// Load .env.local
const envPath = path.join(__dirname, '..', '.env.local');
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

const GAP_FILL_FACILITIES = [
  {
    name: "Infinecs Systems",
    slug: "infinecs-systems",
    parent_company: "Infinecs Systems Sdn. Bhd.",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2870,
    latitude: 5.2950,
    description: "Specialist Malaysian IC design and silicon engineering house providing full turnkey ASIC development, SoC design, and DFT verification.",
    website_url: "https://www.infinecs.com",
    year_established: 2016,
    estimated_workforce: 120,
    capabilities: ["IC_DESIGN", "ASIC", "soc-design", "dft-verification", "rtl-design", "silicon-engineering"],
    is_nss_champion: true
  },
  {
    name: "Weeroc Space",
    slug: "weeroc-space",
    parent_company: "Weeroc SAS",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Persiaran APEC, 63000 Cyberjaya, Selangor",
    state: "Selangor",
    industrial_zone: "Cyberjaya Tech Hub",
    longitude: 101.6560,
    latitude: 2.9220,
    description: "Fabless IC design company specialized in radiation-hardened analog and mixed-signal ASICs for space and aerospace electronics.",
    website_url: "https://www.weeroc.com",
    year_established: 2019,
    estimated_workforce: 45,
    capabilities: ["IC_DESIGN", "rad-hard-asic", "custom-analog", "mixed-signal-ic", "aerospace-silicon"],
    is_nss_champion: false
  },
  {
    name: "Efinix Technology (M) Sdn Bhd",
    slug: "efinix-technology-malaysia",
    parent_company: "Efinix, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2860,
    latitude: 5.2940,
    description: "Efinix's programmable FPGA architecture, Quantum technology, and silicon design development center.",
    website_url: "https://www.efinixinc.com",
    year_established: 2018,
    estimated_workforce: 180,
    capabilities: ["IC_DESIGN", "fpga-architecture", "quantum-fabric", "logic-synthesis", "ip-cores"],
    is_nss_champion: true
  },
  {
    name: "Cortical Labs Bio-Compute R&D",
    slug: "cortical-labs-bio-compute",
    parent_company: "Cortical Labs",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Selangor IC Design Park, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6175,
    latitude: 3.0255,
    description: "Next-generation biological semiconductor and synthetic neural compute architecture research center.",
    website_url: "https://corticallabs.com",
    year_established: 2023,
    estimated_workforce: 35,
    capabilities: ["IC_DESIGN", "bio-semiconductors", "neural-compute-architecture", "custom-silicon", "wetware-interface"],
    is_nss_champion: true
  },
  {
    name: "Quest Global Malaysia",
    slug: "quest-global-malaysia",
    parent_company: "Quest Global Services",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2880,
    latitude: 5.2960,
    description: "Global semiconductor engineering services hub providing silicon verification, EDA layout, and embedded firmware.",
    website_url: "https://www.quest-global.com",
    year_established: 2015,
    estimated_workforce: 250,
    capabilities: ["IC_DESIGN", "silicon-verification", "eda-layout", "post-silicon-validation", "firmware-engineering"],
    is_nss_champion: false
  },
  {
    name: "Dynacraft Industries",
    slug: "dynacraft-industries",
    parent_company: "Dynacraft Industries Sdn. Bhd.",
    ownership_type: "LOCAL_MNC",
    segment: "MATERIALS_CHEMICALS",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2825,
    latitude: 5.2905,
    description: "One of Asia's premier manufacturers of microelectronic leadframes, IC substrates, and precision plated packaging materials.",
    website_url: "https://www.dynacraft.com.my",
    year_established: 1974,
    estimated_workforce: 1400,
    capabilities: ["microelectronic-leadframes", "ic-substrates", "precision-plating", "stamped-leadframes", "packaging-materials"],
    is_nss_champion: true
  },
  {
    name: "NSW Automation",
    slug: "nsw-automation",
    parent_company: "NSW Automation Sdn. Bhd.",
    ownership_type: "LOCAL_MNC",
    segment: "ATE_EQUIPMENT",
    address: "Taman Perindustrian Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Puchong Industrial Zone",
    longitude: 101.6160,
    latitude: 3.0240,
    description: "Global leader in precision sub-nano fluid micro-dispensing equipment for micro-LED, MEMS, and 3D semiconductor packaging.",
    website_url: "https://nswautomation.com",
    year_established: 2004,
    estimated_workforce: 160,
    capabilities: ["micro-dispensing-equipment", "fluid-dispensing", "3d-packaging-equipment", "mems-packaging-automation"],
    is_nss_champion: true
  },
  {
    name: "MAI Storage Memory",
    slug: "mai-storage-memory",
    parent_company: "MAI Storage Technology",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "OSAT_ATP",
    address: "Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4355,
    latitude: 5.2625,
    description: "Industrial memory module packaging, micro-SaaS storage controller testing, and flash memory assembly.",
    website_url: "https://www.maistorage.com",
    year_established: 2020,
    estimated_workforce: 90,
    capabilities: ["memory-packaging", "ssd-controller-test", "flash-memory-assembly", "embedded-storage"],
    is_nss_champion: false
  },
  {
    name: "Jabil Circuit Penang (Batu Kawan)",
    slug: "jabil-circuit-penang",
    parent_company: "Jabil Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Plot 85, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4375,
    latitude: 5.2645,
    description: "Jabil's advanced electronic manufacturing services (EMS) and semiconductor packaging automation mega-site.",
    website_url: "https://www.jabil.com",
    year_established: 1995,
    estimated_workforce: 8000,
    capabilities: ["advanced-packaging", "smt-assembly", "optical-module-assembly", "system-integration"],
    is_nss_champion: true
  },
  {
    name: "United Microelectronics Corp (UMC Malaysia)",
    slug: "umc-malaysia",
    parent_company: "United Microelectronics Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2850,
    latitude: 5.2930,
    description: "UMC's Southeast Asia customer engineering support and foundry silicon coordination center.",
    website_url: "https://www.umc.com",
    year_established: 2010,
    estimated_workforce: 120,
    capabilities: ["foundry-support", "silicon-engineering", "wafer-tapeout-coordination", "process-node-consulting"],
    is_nss_champion: true
  }
];

async function ingestGapFill() {
  console.log(`🚀 Ingesting Gap Fill for ${GAP_FILL_FACILITIES.length} niche fabless & supply chain entities...`);
  let count = 0;

  for (const item of GAP_FILL_FACILITIES) {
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

    // Try RPC agent_upsert_facility first
    const { error: rpcError } = await supabase.rpc('agent_upsert_facility', payload);

    if (!rpcError) {
      console.log(`  ✅ RPC Ingested: ${item.name} [${item.segment} - ${item.state}]`);
      count++;
      continue;
    }

    // Direct table insert with PostGIS location geometry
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

  console.log(`\n🎉 Gap Fill Complete! ${count}/${GAP_FILL_FACILITIES.length} entities successfully updated in Supabase.`);
}

ingestGapFill();
