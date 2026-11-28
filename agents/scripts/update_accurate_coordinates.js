// agents/scripts/update_accurate_coordinates.js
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

// Comprehensive list of exact physical sites for Malaysian semiconductor facilities
const ACCURATE_FACILITIES = [
  // --- STMICROELECTRONICS (MULTI-SITE) ---
  {
    name: "STMicroelectronics Muar Site",
    slug: "stmicroelectronics-muar-site",
    parent_company: "STMicroelectronics N.V.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Tanjung Agas Industrial Complex, 84000 Muar, Johor",
    state: "Johor",
    industrial_zone: "Tanjung Agas Industrial Complex",
    longitude: 102.5658,
    latitude: 2.0573,
    description: "STMicroelectronics' largest automotive & power semiconductor IC packaging and test facility in Asia-Pacific.",
    website_url: "https://www.st.com",
    year_established: 1974,
    estimated_workforce: 4200,
    capabilities: ["power-semiconductor-packaging", "automotive-ic-testing", "leadframe-bga", "microcontroller-assembly"],
    is_nss_champion: true
  },
  {
    name: "STMicroelectronics Penang Technical Office",
    slug: "stmicroelectronics-penang-technical-office",
    parent_company: "STMicroelectronics N.V.",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2830,
    latitude: 5.2950,
    description: "STMicroelectronics' regional technical customer support and silicon application engineering center.",
    website_url: "https://www.st.com",
    year_established: 2012,
    estimated_workforce: 250,
    capabilities: ["application-engineering", "microcontroller-support", "reference-design", "embedded-software"],
    is_nss_champion: false
  },

  // --- INTEL MALAYSIA (MULTI-SITE) ---
  {
    name: "Intel Penang Assembly & Test (PG1/PG2/PG7)",
    slug: "intel-penang-assembly-test",
    parent_company: "Intel Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2859,
    latitude: 5.2923,
    description: "Intel's flagship high-volume processor assembly, System-in-Package, and silicon testing hub.",
    website_url: "https://www.intel.com",
    year_established: 1972,
    estimated_workforce: 10000,
    capabilities: ["system-in-package", "processor-testing", "chiplet-assembly", "high-volume-test"],
    is_nss_champion: true
  },
  {
    name: "Intel Penang Design Center (IPDC)",
    slug: "intel-penang-design-center",
    parent_company: "Intel Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "IC_DESIGN",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2880,
    latitude: 5.2940,
    description: "Intel's largest design center outside the United States specializing in SOC logic design, IP validation, and chipset architecture.",
    website_url: "https://www.intel.com",
    year_established: 1991,
    estimated_workforce: 3500,
    capabilities: ["soc-design", "ip-validation", "logic-design", "fpga-architecture", "post-silicon-validation"],
    is_nss_champion: true
  },
  {
    name: "Intel Batu Kawan (KM9 Foveros 3D Packaging)",
    slug: "intel-batu-kawan-km9",
    parent_company: "Intel Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4350,
    latitude: 5.2650,
    description: "Intel's ultra-advanced 3D Foveros disaggregated chiplet packaging fab mega-site.",
    website_url: "https://www.intel.com",
    year_established: 2021,
    estimated_workforce: 4000,
    capabilities: ["foveros-3d-packaging", "die-to-wafer-bonding", "chiplet-integration", "advanced-substrate"],
    is_nss_champion: true
  },
  {
    name: "Intel Kulim Campus (KCK)",
    slug: "intel-kulim-campus",
    parent_company: "Intel Corporation",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Kulim Hi-Tech Park, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5870,
    latitude: 5.4240,
    description: "Intel's Kulim campus providing board manufacturing, component testing, and global shared service automation.",
    website_url: "https://www.intel.com",
    year_established: 1996,
    estimated_workforce: 3000,
    capabilities: ["board-manufacturing", "component-testing", "test-tooling", "automation-engineering"],
    is_nss_champion: true
  },

  // --- INFINEON TECHNOLOGIES (MULTI-SITE) ---
  {
    name: "Infineon Technologies Melaka",
    slug: "infineon-technologies-melaka",
    parent_company: "Infineon Technologies AG",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Berendam Free Trade Zone, 75350 Melaka",
    state: "Melaka",
    industrial_zone: "Batu Berendam Free Trade Zone",
    longitude: 102.2530,
    latitude: 2.2470,
    description: "Infineon's largest IC assembly and final test plant globally, manufacturing power devices and automotive chips.",
    website_url: "https://www.infineon.com",
    year_established: 1973,
    estimated_workforce: 11000,
    capabilities: ["automotive-power-packaging", "power-mosfet-assembly", "sensor-packaging", "logic-testing"],
    is_nss_champion: true
  },
  {
    name: "Infineon Technologies Kulim (Fab 1 & 2)",
    slug: "infineon-technologies-kulim-fab1-2",
    parent_company: "Infineon Technologies AG",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "Kulim Hi-Tech Park, Phase 2, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5890,
    latitude: 5.4215,
    description: "Front-end 200mm Silicon wafer fab producing automotive and industrial power management semiconductors.",
    website_url: "https://www.infineon.com",
    year_established: 2006,
    estimated_workforce: 4500,
    capabilities: ["200mm-wafer", "power-mosfet", "igbt-fabrication", "automotive-silicon"],
    is_nss_champion: true
  },
  {
    name: "Infineon Technologies Kulim (Fab 3 SiC/GaN Mega Fab)",
    slug: "infineon-technologies-kulim-fab3",
    parent_company: "Infineon Technologies AG",
    ownership_type: "FOREIGN_MNC",
    segment: "WAFER_FAB",
    address: "Kulim Hi-Tech Park, Phase 3, 09000 Kulim, Kedah",
    state: "Kedah",
    industrial_zone: "Kulim Hi-Tech Park",
    longitude: 100.5930,
    latitude: 5.4290,
    description: "World's largest 200mm/300mm Silicon Carbide (SiC) and Gallium Nitride (GaN) wide-bandgap power wafer fab.",
    website_url: "https://www.infineon.com",
    year_established: 2024,
    estimated_workforce: 1500,
    capabilities: ["sic-wafer-fab", "gan-power-semi", "300mm-wafer", "ev-power-conversion"],
    is_nss_champion: true
  },

  // --- INARI AMERTRON (MULTI-SITE) ---
  {
    name: "Inari Amertron Plant 5 (Bayan Lepas)",
    slug: "inari-amertron-plant-5",
    parent_company: "Inari Amertron Berhad",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Plot 87, Hilir Sungai Kluang 4, Bayan Lepas FIZ Phase 4, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2795,
    latitude: 5.2865,
    description: "Inari's primary RF System-in-Package (SiP) assembly and testing facility for flagship smartphone chips.",
    website_url: "https://www.inarigroup.com",
    year_established: 2006,
    estimated_workforce: 6000,
    capabilities: ["rf-system-in-package", "rf-testing", "wafer-bumping", "optocoupler-assembly"],
    is_nss_champion: true
  },
  {
    name: "Inari Amertron Plant 34 (Batu Kawan)",
    slug: "inari-amertron-plant-34",
    parent_company: "Inari Amertron Berhad",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Plot 34, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4370,
    latitude: 5.2610,
    description: "Inari's state-of-the-art OSAT facility for memory chips, optoelectronics, and high-density advanced packaging.",
    website_url: "https://www.inarigroup.com",
    year_established: 2021,
    estimated_workforce: 2500,
    capabilities: ["advanced-packaging", "optoelectronics-assembly", "fiber-optic-transceivers", "memory-sip"],
    is_nss_champion: true
  },
  {
    name: "Inari Amertron Senawang Plant",
    slug: "inari-amertron-senawang-plant",
    parent_company: "Inari Amertron Berhad",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Senawang Industrial Estate, 70450 Seremban, Negeri Sembilan",
    state: "Negeri Sembilan",
    industrial_zone: "Senawang Industrial Estate",
    longitude: 101.9820,
    latitude: 2.7050,
    description: "Inari's optocoupler and LED display component packaging center in Seremban.",
    website_url: "https://www.inarigroup.com",
    year_established: 2011,
    estimated_workforce: 1200,
    capabilities: ["optocouplers", "led-display-assembly", "fiber-optics", "custom-sensor-packaging"],
    is_nss_champion: true
  },

  // --- MICRON MEMORY MALAYSIA (MULTI-SITE) ---
  {
    name: "Micron Memory Malaysia (Batu Kawan Site 1)",
    slug: "micron-memory-malaysia-batu-kawan-1",
    parent_company: "Micron Technology, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Plot 100, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4380,
    latitude: 5.2630,
    description: "Micron's high-capacity NAND flash memory package assembly and test plant.",
    website_url: "https://www.micron.com",
    year_established: 2018,
    estimated_workforce: 3500,
    capabilities: ["nand-flash-assembly", "memory-testing", "ssd-manufacturing", "high-density-packaging"],
    is_nss_champion: true
  },
  {
    name: "Micron Memory Malaysia (Batu Kawan Site 2 Expansion)",
    slug: "micron-memory-malaysia-batu-kawan-2",
    parent_company: "Micron Technology, Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4420,
    latitude: 5.2680,
    description: "Micron's second smart factory expansion dedicated to high-bandwidth memory (HBM) and enterprise SSD validation.",
    website_url: "https://www.micron.com",
    year_established: 2023,
    estimated_workforce: 1500,
    capabilities: ["hbm-module-testing", "enterprise-ssd-test", "smart-factory-automation"],
    is_nss_champion: true
  },

  // --- TEXAS INSTRUMENTS (MULTI-SITE) ---
  {
    name: "Texas Instruments Melaka",
    slug: "texas-instruments-melaka",
    parent_company: "Texas Instruments Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Berendam Free Trade Zone, 75350 Melaka",
    state: "Melaka",
    industrial_zone: "Batu Berendam Free Trade Zone",
    longitude: 102.2510,
    latitude: 2.2485,
    description: "Texas Instruments' advanced analog IC packaging and high-volume testing plant.",
    website_url: "https://www.ti.com",
    year_established: 1972,
    estimated_workforce: 2500,
    capabilities: ["analog-ic-packaging", "power-management-testing", "leadframe-assembly"],
    is_nss_champion: true
  },
  {
    name: "Texas Instruments Kuala Lumpur (Ampang)",
    slug: "texas-instruments-kuala-lumpur",
    parent_company: "Texas Instruments Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Lorong Kuda, 50450 Ampang, Kuala Lumpur",
    state: "Kuala Lumpur",
    industrial_zone: "Ampang Industrial Zone",
    longitude: 101.7320,
    latitude: 3.1580,
    description: "Texas Instruments' flagship assembly and test facility in Kuala Lumpur.",
    website_url: "https://www.ti.com",
    year_established: 1972,
    estimated_workforce: 2000,
    capabilities: ["ic-packaging", "wafer-probing", "automotive-qualification"],
    is_nss_champion: true
  },

  // --- CARSEM & UNISEM (PERAK MULTI-SITE) ---
  {
    name: "Carsem Ipoh (S-Plant)",
    slug: "carsem-ipoh-s-plant",
    parent_company: "Hong Leong Group",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Jaluk Industrial Estate, 30010 Ipoh, Perak",
    state: "Perak",
    industrial_zone: "Jaluk Industrial Estate",
    longitude: 101.0740,
    latitude: 4.5710,
    description: "Carsem's primary QFN, flip-chip, and MEMS packaging plant in Ipoh.",
    website_url: "https://www.carsem.com",
    year_established: 1972,
    estimated_workforce: 4000,
    capabilities: ["micro-qfn", "flip-chip", "mems-packaging", "copper-clip-assembly"],
    is_nss_champion: true
  },
  {
    name: "Carsem Ipoh (M-Plant Jelapang)",
    slug: "carsem-ipoh-m-plant",
    parent_company: "Hong Leong Group",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Taman Meru Industrial Estate, Jelapang, 30020 Ipoh, Perak",
    state: "Perak",
    industrial_zone: "Taman Meru Industrial Estate",
    longitude: 101.0660,
    latitude: 4.6410,
    description: "Carsem's Jelapang facility focused on power semiconductor packaging and automotive testing.",
    website_url: "https://www.carsem.com",
    year_established: 1994,
    estimated_workforce: 3000,
    capabilities: ["power-packaging", "automotive-test", "si-carbide-assembly"],
    is_nss_champion: true
  },
  {
    name: "Unisem Ipoh (Simpang Pulai)",
    slug: "unisem-ipoh-simpang-pulai",
    parent_company: "Tianshui Huatian Technology / Unisem",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Simpang Pulai Industrial Park, 31300 Ipoh, Perak",
    state: "Perak",
    industrial_zone: "Simpang Pulai Industrial Park",
    longitude: 101.1260,
    latitude: 4.5310,
    description: "Unisem's mega OSAT campus offering wafer bumping, flip-chip BGA, and RF module testing.",
    website_url: "https://www.unisemgroup.com",
    year_established: 1989,
    estimated_workforce: 3500,
    capabilities: ["wafer-bumping", "flip-chip-bga", "rf-module-test", "wlcsp"],
    is_nss_champion: true
  },

  // --- ONSEMI & NXP (SEREMBAN, NEGERI SEMBILAN) ---
  {
    name: "Onsemi Seremban",
    slug: "onsemi-seremban",
    parent_company: "ON Semiconductor Corp.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Senawang Industrial Estate, 70450 Seremban, Negeri Sembilan",
    state: "Negeri Sembilan",
    industrial_zone: "Senawang Industrial Estate",
    longitude: 101.9790,
    latitude: 2.7080,
    description: "Onsemi's manufacturing facility for power MOSFETs, diodes, and discrete automotive components.",
    website_url: "https://www.onsemi.com",
    year_established: 1979,
    estimated_workforce: 2200,
    capabilities: ["discrete-power-packaging", "automotive-mosfet", "small-signal-assembly"],
    is_nss_champion: false
  },
  {
    name: "NXP Semiconductors Seremban",
    slug: "nxp-semiconductors-seremban",
    parent_company: "NXP Semiconductors N.V.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Senawang Industrial Estate, 70450 Seremban, Negeri Sembilan",
    state: "Negeri Sembilan",
    industrial_zone: "Senawang Industrial Estate",
    longitude: 101.9810,
    latitude: 2.7060,
    description: "NXP's automotive MCU and analog semiconductor testing and packaging site.",
    website_url: "https://www.nxp.com",
    year_established: 1974,
    estimated_workforce: 1800,
    capabilities: ["automotive-mcu-testing", "analog-packaging", "microcontroller-burn-in"],
    is_nss_champion: false
  },

  // --- MELAKA OTHER MAJOR SITES ---
  {
    name: "Dominant Opto Technologies",
    slug: "dominant-opto-technologies",
    parent_company: "Dominant Opto",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Batu Berendam Free Trade Zone, 75350 Melaka",
    state: "Melaka",
    industrial_zone: "Batu Berendam Free Trade Zone",
    longitude: 102.2540,
    latitude: 2.2460,
    description: "Leading automotive LED packaging and optoelectronic component manufacturer.",
    website_url: "https://www.dominant-semi.com",
    year_established: 2000,
    estimated_workforce: 2800,
    capabilities: ["automotive-led", "optoelectronic-packaging", "surface-mount-led"],
    is_nss_champion: true
  },
  {
    name: "UTAC Manufacturing Services Melaka",
    slug: "utac-manufacturing-services-melaka",
    parent_company: "UTAC Group",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Batu Berendam Free Trade Zone, 75350 Melaka",
    state: "Melaka",
    industrial_zone: "Batu Berendam Free Trade Zone",
    longitude: 102.2520,
    latitude: 2.2490,
    description: "UTAC's OSAT plant specializing in analog, mixed-signal, and power IC packaging.",
    website_url: "https://www.utacgroup.com",
    year_established: 1996,
    estimated_workforce: 1600,
    capabilities: ["mixed-signal-testing", "qfn-assembly", "power-management-packaging"],
    is_nss_champion: false
  },

  // --- KEDAH KULIM HI-TECH PARK FOUNDRIES & FAB EQUIPMENT ---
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
    description: "Front-end power semiconductor wafer fabrication plant manufacturing IGBTs and SiC devices.",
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
    description: "Advanced 200mm LED and micro-LED optoelectronic semiconductor wafer fabrication plant.",
    website_url: "https://ams-osram.com",
    year_established: 2017,
    estimated_workforce: 5000,
    capabilities: ["optoelectronics", "micro-led-fab", "gan-on-si", "sensor-wafer-processing"],
    is_nss_champion: true
  },

  // --- SELANGOR & CYBERJAYA FABLESS & R&D ---
  {
    name: "Selangor IC Design Park Hub (PFCC Puchong)",
    slug: "selangor-ic-design-park-hub",
    parent_company: "SIDEC",
    ownership_type: "LOCAL_MNC",
    segment: "IC_DESIGN",
    address: "Tower 4, PFCC, Bandar Puteri Puchong, 47100 Puchong, Selangor",
    state: "Selangor",
    industrial_zone: "Selangor IC Design Park",
    longitude: 101.6171,
    latitude: 3.0251,
    description: "Southeast Asia's premier IC design hub supporting fabless teams with EDA servers and MPW shuttles.",
    website_url: "https://www.sidec.com.my",
    year_established: 2024,
    estimated_workforce: 500,
    capabilities: ["asic-design", "ip-core-licensing", "eda-tools-server-farm", "mpw-shuttle-coordination"],
    is_nss_champion: true
  },
  {
    name: "SkyeChip Cyberjaya R&D Center",
    slug: "skyechip-cyberjaya",
    parent_company: "SkyeChip",
    ownership_type: "LOCAL_SME_STARTUP",
    segment: "IC_DESIGN",
    address: "Persiaran APEC, 63000 Cyberjaya, Selangor",
    state: "Selangor",
    industrial_zone: "Cyberjaya Tech Hub",
    longitude: 101.6558,
    latitude: 2.9213,
    description: "High-performance IP and ASIC design house specializing in AI accelerators and HBM3 controllers.",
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
    name: "MIMOS Berhad National Wafer R&D Fab",
    slug: "mimos-berhad-national-wafer-fab",
    parent_company: "MIMOS Berhad",
    ownership_type: "LOCAL_MNC",
    segment: "R_AND_D_ACADEMIA",
    address: "Technology Park Malaysia, Bukit Jalil, 57000 Kuala Lumpur",
    state: "Kuala Lumpur",
    industrial_zone: "Technology Park Malaysia",
    longitude: 101.6910,
    latitude: 3.0480,
    description: "National semiconductor research and development center operating a 200mm MEMS and IC prototype fab.",
    website_url: "https://www.mimos.my",
    year_established: 1985,
    estimated_workforce: 800,
    capabilities: ["mems-prototyping", "semiconductor-rd", "silicon-testing", "failure-analysis"],
    is_nss_champion: true
  },

  // --- SARAWAK (KUCHING) ---
  {
    name: "X-FAB Sarawak (Kuching 200mm Specialty Fab)",
    slug: "x-fab-sarawak-kuching",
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

  // --- PENANG OTHER MAJOR SITES ---
  {
    name: "Keysight Technologies Malaysia (Bayan Lepas)",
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
    name: "ViTrox Campus 2.0 (Batu Kawan)",
    slug: "vitrox-campus-2",
    parent_company: "ViTrox Corporation Berhad",
    ownership_type: "LOCAL_MNC",
    segment: "ATE_EQUIPMENT",
    address: "Plot 77, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4360,
    latitude: 5.2640,
    description: "ViTrox's flagship automated optical inspection (AOI) and X-ray inspection equipment manufacturing campus.",
    website_url: "https://www.vitrox.com",
    year_established: 2000,
    estimated_workforce: 1800,
    capabilities: ["3d-aoi-inspection", "x-ray-inspection", "wafer-vision-inspection", "semiconductor-ate"],
    is_nss_champion: true
  },
  {
    name: "Greatech Technology Berhad",
    slug: "greatech-technology-berhad",
    parent_company: "Greatech Technology",
    ownership_type: "LOCAL_MNC",
    segment: "ATE_EQUIPMENT",
    address: "Plot 116, Batu Kawan Industrial Park, 14100 Simpang Ampat, Penang",
    state: "Penang",
    industrial_zone: "Batu Kawan Industrial Park",
    longitude: 100.4390,
    latitude: 5.2620,
    description: "Automation equipment manufacturer for semiconductor wafer handling and solar cell assembly.",
    website_url: "https://www.greatech-group.com",
    year_established: 1997,
    estimated_workforce: 1300,
    capabilities: ["wafer-handling-automation", "solar-assembly-equipment", "cleanroom-automation"],
    is_nss_champion: true
  },
  {
    name: "Aemulus Corporation Berhad",
    slug: "aemulus-corporation-berhad",
    parent_company: "Aemulus Holdings Berhad",
    ownership_type: "LOCAL_MNC",
    segment: "ATE_EQUIPMENT",
    address: "Bayan Lepas Free Industrial Zone, Phase 4, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2820,
    latitude: 5.2930,
    description: "Malaysian ATE semiconductor test system designer for RF, CMOS image sensor, and power management chips.",
    website_url: "https://www.aemulus.com",
    year_established: 2004,
    estimated_workforce: 350,
    capabilities: ["rf-tester-design", "cmos-sensor-test", "power-semiconductor-tester"],
    is_nss_champion: false
  },
  {
    name: "Globetronics Technology Berhad",
    slug: "globetronics-technology-berhad",
    parent_company: "Globetronics Technology",
    ownership_type: "LOCAL_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone, Phase 2, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2870,
    latitude: 5.2960,
    description: "OSAT provider for optical sensors, gesture sensors, and quartz crystal timing ICs.",
    website_url: "https://www.globetronics.com.my",
    year_established: 1991,
    estimated_workforce: 1800,
    capabilities: ["optical-sensor-packaging", "timing-device-assembly", "wafer-sorting"],
    is_nss_champion: false
  },
  {
    name: "Amkor Technology Malaysia",
    slug: "amkor-technology-malaysia",
    parent_company: "Amkor Technology Inc.",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone, Phase 3, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2840,
    latitude: 5.2910,
    description: "Amkor's OSAT facility providing IC packaging, leadframe BGA, and wafer probing.",
    website_url: "https://www.amkor.com",
    year_established: 1999,
    estimated_workforce: 2200,
    capabilities: ["leadframe-bga", "wafer-probing", "test-services"],
    is_nss_champion: false
  },
  {
    name: "TF AMD Microelectronics",
    slug: "tf-amd-microelectronics",
    parent_company: "TongFu Microelectronics / AMD",
    ownership_type: "FOREIGN_MNC",
    segment: "OSAT_ATP",
    address: "Bayan Lepas Free Industrial Zone, Phase 4, 11900 Bayan Lepas, Penang",
    state: "Penang",
    industrial_zone: "Bayan Lepas Free Industrial Zone",
    longitude: 100.2800,
    latitude: 5.2880,
    description: "Joint venture OSAT facility dedicated to high-performance AMD CPU/GPU packaging and testing.",
    website_url: "https://www.tf-amd.com",
    year_established: 1972,
    estimated_workforce: 3000,
    capabilities: ["cpu-gpu-packaging", "flip-chip-fcbga", "advanced-test-engineering"],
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
  }
];

async function updateCoordinates() {
  console.log(`🧹 Resetting table and seeding ${ACCURATE_FACILITIES.length} curated multi-site facilities with PostGIS coordinates...`);

  // Delete all old rows to clean up unmapped state-fallback entries
  const { error: deleteErr } = await supabase
    .from('semiconductor_facilities')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (deleteErr) {
    console.error('⚠️ Table cleanup note:', deleteErr.message);
  }

  let count = 0;

  for (const item of ACCURATE_FACILITIES) {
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
      console.log(`  ✅ RPC Ingested: ${item.name} (${item.state} - [${item.longitude}, ${item.latitude}])`);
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
      console.log(`  ✅ Direct Ingested: ${item.name} (${item.state} - [${item.longitude}, ${item.latitude}])`);
      count++;
    } else {
      console.error(`  ❌ Failed ${item.name}: ${dbError.message}`);
    }
  }

  console.log(`\n🎉 Complete! ${count}/${ACCURATE_FACILITIES.length} accurate multi-site facilities updated in Supabase.`);
}

updateCoordinates();
