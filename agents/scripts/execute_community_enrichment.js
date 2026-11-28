// agents/scripts/execute_community_enrichment.js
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

const COMMUNITY_ENRICHMENT_FACILITIES = [
  {
    name: "Renesas Semiconductor KL",
    slug: "renesas-semiconductor-kl",
    parent_company: "Renesas Electronics Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Telok Panglima Garang Industrial Estate, 42500 Telok Panglima Garang, Selangor",
    state: "Selangor",
    industrial_zone: "Telok Panglima Garang Industrial Estate",
    longitude: 101.4650,
    latitude: 2.9120,
    description: "Renesas' microcontroller and automotive semiconductor packaging and testing plant in Telok Panglima Garang.",
    website_url: "https://www.renesas.com",
    year_established: 1974,
    estimated_workforce: 2500,
    capabilities: ["microcontroller-assembly", "automotive-testing", "qfn-packaging", "wafer-sorting"],
    is_nss_champion: true
  },
  {
    name: "Renesas Semiconductor Design Penang",
    slug: "renesas-semiconductor-design-penang",
    parent_company: "Renesas Electronics Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2860,
    latitude: 5.2945,
    description: "Renesas' specialist IC design center focusing on automotive SOC design, MCU IP, and analog IC layout.",
    website_url: "https://www.renesas.com",
    year_established: 1998,
    estimated_workforce: 450,
    capabilities: ["IC_DESIGN", "ASIC", "RTL-verification", "automotive-mcu-design", "custom-analog"],
    is_nss_champion: true
  },
  {
    name: "Renesas Semiconductor Kulim",
    slug: "renesas-semiconductor-kulim",
    parent_company: "Renesas Electronics Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "Kulim Hi-Tech Park, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5900,
    latitude: 5.4230,
    description: "Renesas' power semiconductor and microcontroller wafer fabrication site in Kulim.",
    website_url: "https://www.renesas.com",
    year_established: 2004,
    estimated_workforce: 1200,
    capabilities: ["200mm-wafer", "power-semiconductors", "automotive-mcu-fab", "cleanroom-processing"],
    is_nss_champion: true
  },
  {
    name: "Heraeus Materials Malaysia",
    slug: "heraeus-materials-malaysia",
    parent_company: "Heraeus Holding GmbH",
    ownership_type: "FOREIGN_MNC",
    segment: "MATERIALS_CHEMICALS",
    address: "Tanjung Agas Industrial Complex, 84000 Muar, Johor",
    state: "Johor",
    industrial_zone: "Tanjung Agas Industrial Complex",
    longitude: 102.5690,
    latitude: 2.0580,
    description: "Heraeus' high-purity semiconductor bonding wire, solder paste, and packaging materials plant.",
    website_url: "https://www.heraeus.com",
    year_established: 1995,
    estimated_workforce: 850,
    capabilities: ["bonding-wire", "solder-paste", "semiconductor-packaging-materials", "precious-metal-alloys"],
    is_nss_champion: true
  },
  {
    name: "Hoya Electronics Malaysia",
    slug: "hoya-electronics-malaysia",
    parent_company: "Hoya Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "MATERIALS_CHEMICALS",
    address: "Kulim Hi-Tech Park, Phase 2, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5860,
    latitude: 5.4250,
    description: "Hoya's key manufacturing site for advanced EUV photomask blanks and optical glass substrates for lithography.",
    website_url: "https://www.hoya.com",
    year_established: 2005,
    estimated_workforce: 900,
    capabilities: ["euv-photomask-blanks", "lithography-glass", "semiconductor-substrates", "ultra-clean-processing"],
    is_nss_champion: true
  },
  {
    name: "Vishay Semiconductor Malaysia",
    slug: "vishay-semiconductor-malaysia",
    parent_company: "Vishay Intertechnology, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Berendam Free Trade Zone, 75350 Melaka",
    state: "Melaka",
    industrial_zone: "Batu Berendam Free Trade Zone",
    longitude: 102.2505,
    latitude: 2.2475,
    description: "Vishay's assembly and testing plant for discrete semiconductors, power diodes, and optoelectronics.",
    website_url: "https://www.vishay.com",
    year_established: 1987,
    estimated_workforce: 1800,
    capabilities: ["discrete-semiconductors", "power-diodes", "optoelectronics-assembly", "leadframe-packaging"],
    is_nss_champion: false
  },
  {
    name: "ATX Semiconductor Malaysia",
    slug: "atx-semiconductor-malaysia",
    parent_company: "ATX Semiconductor Group",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Berendam Free Trade Zone, 75350 Melaka",
    state: "Melaka",
    industrial_zone: "Batu Berendam Free Trade Zone",
    longitude: 102.2535,
    latitude: 2.2465,
    description: "Turnkey OSAT IC testing and advanced packaging provider in Melaka.",
    website_url: "https://www.atxsemi.com",
    year_established: 2001,
    estimated_workforce: 1200,
    capabilities: ["ic-testing", "qfn-packaging", "bga-assembly", "wafer-probing"],
    is_nss_champion: false
  },
  {
    name: "Wolfspeed Malaysia",
    slug: "wolfspeed-malaysia",
    parent_company: "Wolfspeed, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "MATERIALS_CHEMICALS",
    address: "Taman Meru Industrial Estate, Jelapang, 30020 Ipoh, Perak",
    state: "Perak",
    industrial_zone: "Taman Meru Industrial Estate",
    longitude: 101.0680,
    latitude: 4.6430,
    description: "Wolfspeed's power semiconductor materials and Silicon Carbide (SiC) wafer substrate processing site in Ipoh.",
    website_url: "https://www.wolfspeed.com",
    year_established: 2019,
    estimated_workforce: 650,
    capabilities: ["sic-substrates", "wide-bandgap-materials", "wafer-dicing", "crystal-processing"],
    is_nss_champion: true
  },
  {
    name: "Analog Devices Malaysia",
    slug: "analog-devices-malaysia",
    parent_company: "Analog Devices, Inc. (ADI)",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2875,
    latitude: 5.2935,
    description: "Analog Devices' integrated IC design center and precision signal chain product development hub.",
    website_url: "https://www.analog.com",
    year_established: 1994,
    estimated_workforce: 800,
    capabilities: ["IC_DESIGN", "custom-analog", "signal-chain-design", "mixed-signal-asic", "post-silicon-testing"],
    is_nss_champion: true
  },
  {
    name: "Lumileds Malaysia",
    slug: "lumileds-malaysia",
    parent_company: "Lumileds Holding B.V.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2835,
    latitude: 5.2915,
    description: "Lumileds' high-power LED and automotive optoelectronic LED packaging and testing center.",
    website_url: "https://www.lumileds.com",
    year_established: 1999,
    estimated_workforce: 2400,
    capabilities: ["automotive-led-packaging", "high-power-led", "wafer-dicing", "color-binning"],
    is_nss_champion: true
  },
  {
    name: "Western Digital (SanDisk) Penang",
    slug: "western-digital-sandisk-penang",
    parent_company: "Western Digital Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4340,
    latitude: 5.2635,
    description: "Western Digital's advanced flash memory packaging and smart lightsout SSD test facility.",
    website_url: "https://www.westerndigital.com",
    year_established: 2011,
    estimated_workforce: 5500,
    capabilities: ["flash-memory-packaging", "ssd-assembly", "high-volume-testing", "smart-factory-automation"],
    is_nss_champion: true
  },
  {
    name: "Altera (Intel PSG) Malaysia",
    slug: "altera-intel-psg-malaysia",
    parent_company: "Altera Corporation / Intel",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2865,
    latitude: 5.2955,
    description: "Altera's dedicated FPGA chip design, IP core development, and Quartus synthesis software design center.",
    website_url: "https://www.altera.com",
    year_established: 1995,
    estimated_workforce: 1200,
    capabilities: ["IC_DESIGN", "fpga-design", "RTL-verification", "physical-design", "ip-core-development"],
    is_nss_champion: true
  },
  {
    name: "Amkor Technology Selangor",
    slug: "amkor-technology-selangor",
    parent_company: "Amkor Technology Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Telok Panglima Garang Industrial Estate, 42500 Telok Panglima Garang, Selangor",
    state: "Selangor",
    industrial_zone: "Telok Panglima Garang Industrial Estate",
    longitude: 101.4680,
    latitude: 2.9150,
    description: "Amkor's advanced IC packaging and system-in-package (SiP) manufacturing plant in Selangor.",
    website_url: "https://www.amkor.com",
    year_established: 2018,
    estimated_workforce: 1800,
    capabilities: ["system-in-package", "leadframe-packaging", "bga-assembly", "wafer-probing"],
    is_nss_champion: true
  },
  {
    name: "Oppstar Technology",
    slug: "oppstar-technology",
    parent_company: "Oppstar Berhad",
    ownership_type: "LOCAL_MNC",
    segment: "IC_DESIGN",
    address: "Selangor IC Design Park 1, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6180,
    latitude: 3.0260,
    description: "Premier Malaysian IC design house specializing in advanced node physical design, turnkey ASIC layout, and DFI verification.",
    website_url: "https://www.oppstar.com.my",
    year_established: 2014,
    estimated_workforce: 320,
    capabilities: ["IC_DESIGN", "ASIC", "physical-design", "DFI", "custom-analog", "RTL-verification", "finfet-nodes"],
    is_nss_champion: true
  }
];

async function ingestCommunityEnrichment() {
  console.log(`🚀 Executing Community Enrichment for ${COMMUNITY_ENRICHMENT_FACILITIES.length} facilities...`);
  let count = 0;

  for (const item of COMMUNITY_ENRICHMENT_FACILITIES) {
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

  console.log(`\n🎉 Community Enrichment Complete! ${count}/${COMMUNITY_ENRICHMENT_FACILITIES.length} facilities successfully updated in Supabase.`);
}

ingestCommunityEnrichment();
