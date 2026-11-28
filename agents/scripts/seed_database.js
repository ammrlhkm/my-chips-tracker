// agents/scripts/seed_database.js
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

const SEED_FACILITIES = [
  {
    name: "Intel Technology Penang",
    slug: "intel-technology-penang",
    parent_company: "Intel Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2859,
    latitude: 5.2923,
    description: "Intel's landmark advanced packaging (Foveros 3D) and high-volume test facility in Penang.",
    website_url: "https://www.intel.com",
    year_established: 1972,
    estimated_workforce: 14000,
    capabilities: ["advanced-packaging", "foveros-3d", "chiplet-assembly", "silicon-testing", "system-in-package"],
    is_nss_champion: true
  },
  {
    name: "Micron Memory Malaysia",
    slug: "micron-memory-malaysia",
    parent_company: "Micron Technology, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Plot 100, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4380,
    latitude: 5.2630,
    description: "State-of-the-art NAND memory assembly and high-density SSD testing center in Batu Kawan.",
    website_url: "https://www.micron.com",
    year_established: 2018,
    estimated_workforce: 4000,
    capabilities: ["nand-flash-assembly", "memory-testing", "ssd-manufacturing", "high-density-packaging"],
    is_nss_champion: true
  },
  {
    name: "Keysight Technologies Malaysia",
    slug: "keysight-technologies-malaysia",
    parent_company: "Keysight Technologies",
    ownership_type: "FOREIGN_MNC",
    segment: "ATE_EQUIPMENT",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2885,
    latitude: 5.2980,
    description: "Global electronic test & measurement hardware R&D and semiconductor ATE instrumentation facility.",
    website_url: "https://www.keysight.com",
    year_established: 1972,
    estimated_workforce: 3000,
    capabilities: ["ate-hardware", "rf-testing", "semiconductor-parametric-test", "signal-analyzers"],
    is_nss_champion: true
  },
  {
    name: "Pentamaster Corporation Berhad",
    slug: "pentamaster-corporation-berhad",
    parent_company: "Pentamaster Corporation",
    ownership_type: "LOCAL_MNC",
    segment: "ATE_EQUIPMENT",
    address: "Plot 18 & 19, Technoplex, Medan Bayan Lepas, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2780,
    latitude: 5.2950,
    description: "Leading Malaysian home-grown automated test equipment (ATE) and factory automation solutions provider.",
    website_url: "https://www.pentamaster.com.my",
    year_established: 1995,
    estimated_workforce: 1200,
    capabilities: ["optical-sensor-test", "wafer-level-burn-in", "si-carbide-test", "automated-material-handling"],
    is_nss_champion: true
  },
  {
    name: "ASE Electronics Malaysia",
    slug: "ase-electronics-malaysia",
    parent_company: "ASE Technology Holding Co.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone, Phase 4, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2810,
    latitude: 5.2890,
    description: "Turnkey OSAT IC assembly and semiconductor packaging provider for global fabless OEMs.",
    website_url: "https://www.aseglobal.com",
    year_established: 1991,
    estimated_workforce: 3200,
    capabilities: ["leadframe-packaging", "flip-chip-bga", "copper-wire-bonding", "automotive-testing"],
    is_nss_champion: false
  },
  {
    name: "Skylain Microelectronics",
    slug: "skylain-microelectronics",
    parent_company: "Skylain Group",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "Selangor IC Design Park, PFCC Tower, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6163,
    latitude: 3.0256,
    description: "Specialist fabless chip design house focused on analog power management ICs and IoT edge silicon.",
    website_url: "https://www.skylain.com",
    year_established: 2023,
    estimated_workforce: 80,
    capabilities: ["power-management-ic", "analog-design", "eda-synthesis", "mixed-signal-asic"],
    is_nss_champion: false
  },
  {
    name: "SilTerra Malaysia",
    slug: "silterra-malaysia",
    parent_company: "DNeX (Dagang NeXchange Berhad)",
    ownership_type: "LOCAL_MNC",
    segment: "WAFER_FAB",
    address: "Kulim Hi-Tech Park, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5847,
    latitude: 5.4262,
    description: "Malaysia's flagship 200mm pure-play wafer foundry manufacturing MEMS, CMOS, and BCD technologies.",
    website_url: "https://www.silterra.com",
    year_established: 1995,
    estimated_workforce: 1500,
    capabilities: ["200mm-wafer", "mems", "silicon-photonics", "bcd-process", "cmos-image-sensor"],
    is_nss_champion: true
  },
  {
    name: "Fuji Electric Semiconductor Malaysia",
    slug: "fuji-electric-semiconductor-malaysia",
    parent_company: "Fuji Electric Co., Ltd.",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "Kulim Hi-Tech Park, Phase 3, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5910,
    latitude: 5.4310,
    description: "Front-end power semiconductor wafer fabrication plant manufacturing IGBTs and SiC devices for EV applications.",
    website_url: "https://www.fujielectric.com",
    year_established: 1998,
    estimated_workforce: 2200,
    capabilities: ["power-semiconductors", "igbt-fabrication", "sic-devices", "automotive-wafer-fab"],
    is_nss_champion: true
  },
  {
    name: "ams OSRAM Opto Semiconductors",
    slug: "ams-osram-opto-semiconductors",
    parent_company: "ams OSRAM AG",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "Kulim Hi-Tech Park, Phase 1, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5980,
    latitude: 5.4190,
    description: "Advanced 200mm LED and micro-LED optoelectronic semiconductor wafer fabrication facility.",
    website_url: "https://ams-osram.com",
    year_established: 2017,
    estimated_workforce: 5000,
    capabilities: ["optoelectronics", "micro-led-fab", "gan-on-si", "sensor-wafer-processing"],
    is_nss_champion: true
  },
  {
    name: "Selangor IC Design Park Hub",
    slug: "selangor-ic-design-park-hub",
    parent_company: "SIDEC",
    ownership_type: "LOCAL_MNC",
    segment: "IC_DESIGN",
    address: "Tower 4, PFCC, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6171,
    latitude: 3.0251,
    description: "Southeast Asia's premier IC design hub enabling local fabless teams with world-class EDA tools and MPW shuttles.",
    website_url: "https://www.sidec.com.my",
    year_established: 2024,
    estimated_workforce: 500,
    capabilities: ["asic-design", "ip-core-licensing", "eda-tools-server-farm", "mpw-shuttle-coordination"],
    is_nss_champion: true
  },
  {
    name: "SkyeChip Sdn. Bhd.",
    slug: "skyechip-sdn-bhd",
    parent_company: "SkyeChip",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "Persiaran APEC, 63000 Cyberjaya, Selangor",
    state: "Selangor",
    industrial_zone: "Cyberjaya Tech Hub",
    longitude: 101.6558,
    latitude: 2.9213,
    description: "High-performance IP and ASIC silicon design house specializing in AI accelerator controllers and HBM3 interface IP.",
    website_url: "https://www.skyechip.com",
    year_established: 2019,
    estimated_workforce: 150,
    capabilities: ["hbm3-controller", "ai-accelerator-asic", "pcie-gen6-ip", "finfet-design-nodes"],
    is_nss_champion: true
  },
  {
    name: "Great Asic Technology",
    slug: "great-asic-technology",
    parent_company: "Great Asic",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "PFCC Tower 5, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6168,
    latitude: 3.0248,
    description: "Turnkey ASIC physical design, layout verification, and advanced node tape-out services center.",
    website_url: "https://www.greatasic.com",
    year_established: 2021,
    estimated_workforce: 60,
    capabilities: ["turnkey-asic", "backend-physical-design", "dft-verification", "tape-out-services"],
    is_nss_champion: false
  },
  {
    name: "X-FAB Sarawak (Kuching Expansion)",
    slug: "x-fab-sarawak-kuching-expansion",
    parent_company: "X-FAB Silicon Foundries",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "1, Sama Jaya Free Industrial Zone, 93350 Kuching, Sarawak",
    state: "Sarawak",
    industrial_zone: "Sama Jaya Free Industrial Zone",
    longitude: 110.3995,
    latitude: 1.5204,
    description: "Analog/mixed-signal 200mm foundry expansion delivering automotive and medical MEMS sensors.",
    website_url: "https://www.xfab.com",
    year_established: 2006,
    estimated_workforce: 1400,
    capabilities: ["200mm-wafer", "automotive-mems", "cmos-mixed-signal", "high-voltage-silicon"],
    is_nss_champion: true
  },
  {
    name: "Inari Amertron Berhad",
    slug: "inari-amertron-berhad",
    parent_company: "Inari Amertron",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Plot 87, Hilir Sungai Kluang 4, Bayan Lepas FIZ Phase 4, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2795,
    latitude: 5.2865,
    description: "Malaysia's largest OSAT provider specialized in RF transceivers, optocouplers, and fiber optic modules.",
    website_url: "https://www.inarigroup.com",
    year_established: 2006,
    estimated_workforce: 6000,
    capabilities: ["rf-system-in-package", "si-testing", "optocoupler-assembly", "wafer-bumping"],
    is_nss_champion: true
  },
  {
    name: "Infineon Technologies Kulim",
    slug: "infineon-technologies-kulim",
    parent_company: "Infineon Technologies AG",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "Kulim Hi-Tech Park, Phase 2, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5890,
    latitude: 5.4215,
    description: "World's largest 200mm/300mm Silicon Carbide (SiC) and Gallium Nitride (GaN) power semiconductor fab.",
    website_url: "https://www.infineon.com",
    year_established: 2006,
    estimated_workforce: 4500,
    capabilities: ["sic-wafer-fab", "gan-power-semi", "300mm-wafer", "automotive-power-silicon"],
    is_nss_champion: true
  }
];

async function seed() {
  console.log(`🚀 Seeding ${SEED_FACILITIES.length} facilities to Supabase (${url})...`);
  let successCount = 0;

  for (const item of SEED_FACILITIES) {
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
    const { data: rpcData, error: rpcError } = await supabase.rpc('agent_upsert_facility', payload);

    if (!rpcError) {
      console.log(`  ✅ RPC agent_upsert_facility succeeded for: ${item.name}`);
      successCount++;
      continue;
    }

    console.log(`  ⚠️ RPC agent_upsert_facility note (${rpcError.message}). Attempting direct table upsert...`);

    // Fallback: Direct table upsert
    const tableRow = {
      name: item.name,
      slug: item.slug,
      parent_company: item.parent_company,
      ownership_type: item.ownership_type,
      segment: item.segment,
      address: item.address,
      state: item.state,
      industrial_zone: item.industrial_zone,
      longitude: item.longitude,
      latitude: item.latitude,
      location: `POINT(${item.longitude} ${item.latitude})`,
      description: item.description,
      website_url: item.website_url,
      year_established: item.year_established,
      estimated_workforce: item.estimated_workforce,
      capabilities: item.capabilities,
      is_nss_champion: item.is_nss_champion
    };

    const { data: tableData, error: tableError } = await supabase
      .from('semiconductor_facilities')
      .upsert(tableRow, { onConflict: 'slug' });

    if (!tableError) {
      console.log(`  ✅ Direct table upsert succeeded for: ${item.name}`);
      successCount++;
    } else {
      console.error(`  ❌ Failed to seed ${item.name}: ${tableError.message}`);
    }
  }

  console.log(`\n🎉 Seeding complete! ${successCount}/${SEED_FACILITIES.length} facilities processed.`);
}

seed();
