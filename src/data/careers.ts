// src/data/careers.ts
// Career roadmap for Malaysia's semiconductor industry (/careers).
//
// SALARY RULE: every RM figure below is a published statistic with a source in
// SOURCES. No estimates. A stage's range is simply the min–max of the typical
// salaries of the roles listed for it. Where no published figure exists for an
// exact semiconductor job title (e.g. "RTL design engineer"), the closest
// published role is used and `proxy: true` says so on the page.
import type { IndustrySegment } from '@/lib/types';

export type SourceId = 'jobstreet' | 'dosm-sws' | 'dosm-formal' | 'mida-talent' | 'mida-arm';

export interface SalarySource {
  id: SourceId;
  name: string;
  detail: string;
  url: string;
  asOf: string;
}

export const SOURCES: Record<SourceId, SalarySource> = {
  jobstreet: {
    id: 'jobstreet',
    name: 'JobStreet Malaysia salary insights',
    detail:
      '“Typical monthly salary” per role, “based on full-time salary ranges disclosed by employers on Jobstreet job ads”. All industries, all experience levels; not semiconductor-specific.',
    url: 'https://my.jobstreet.com/career-advice/role/hardware-engineer/salary',
    asOf: 'November 2026',
  },
  'dosm-sws': {
    id: 'dosm-sws',
    name: 'DOSM Salaries & Wages Survey 2025',
    detail:
      'Official median monthly wage (basic pay + regular allowances + overtime, excluding bonuses), Malaysian employees aged 15–64, all industries.',
    url: 'https://open.dosm.gov.my/publications/salaries_wages_2025',
    asOf: '2025 (published Sept 2026)',
  },
  'dosm-formal': {
    id: 'dosm-formal',
    name: 'DOSM formal-sector wages (EPF/SOCSO records)',
    detail: 'Median monthly wage incl. bonuses and allowances, “electrical & electronic” manufacturing, all job levels (operators to managers).',
    url: 'https://open.dosm.gov.my/data-catalogue/formal_wages_msic',
    asOf: 'June 2026',
  },
  'mida-talent': {
    id: 'mida-talent',
    name: 'MIDA: talent at SEMICON SEA 2026',
    detail: 'MRI3 programme (USM + 27 industry partners): graduates enter full-time roles “at starting salaries above RM4,000”.',
    url: 'https://www.mida.gov.my/media-release/mida-positions-talent-at-the-centre-of-malaysias-semiconductor-growth/',
    asOf: '7 May 2026',
  },
  'mida-arm': {
    id: 'mida-arm',
    name: 'MIDA and Arm agreement',
    detail: 'National partnership: “training programmes for 10,000 IC design engineers”.',
    url: 'https://www.mida.gov.my/media-release/mida-and-arm-limited-forge-agreement-to-boost-malaysias-semiconductor-industry/',
    asOf: '5 March 2025',
  },
};

/** Official context figures shown above the roadmap. */
export const BENCHMARKS: { label: string; value: number; note: string; source: SourceId }[] = [
  { label: 'Professionals', value: 6124, note: 'median, all industries', source: 'dosm-sws' },
  { label: 'Degree holders', value: 4571, note: 'median, tertiary-educated', source: 'dosm-sws' },
  { label: 'Technicians & associate professionals', value: 3852, note: 'median, all industries', source: 'dosm-sws' },
  { label: 'E&E manufacturing workforce', value: 2927, note: 'median incl. bonuses, all levels', source: 'dosm-formal' },
];

export interface RoleSalary {
  role: string;
  /** Typical monthly salary, RM. */
  rm: number;
  /** JobStreet salary page slug (my.jobstreet.com/career-advice/role/<slug>/salary). */
  slug: string;
  /** True when the published role is the closest match, not the exact semiconductor title. */
  proxy?: boolean;
}

export interface CareerStage {
  title: string;
  years: string;
  what: string;
  skills: string[];
  roles: RoleSalary[];
  /** Extra sourced fact for the stage (e.g. graduate starting salary). */
  note?: { text: string; source: SourceId };
}

export interface CareerTrack {
  id: string;
  name: string;
  segments: IndustrySegment[];
  tagline: string;
  education: string;
  specialisations: string[];
  /** Matches job titles in data/jobs.json for "openings now". */
  jobKeywords: RegExp;
  stages: CareerStage[];
  pathways?: { text: string; source: SourceId }[];
}

const r = (role: string, rm: number, slug: string, proxy = false): RoleSalary => ({ role, rm, slug, proxy });

export const TRACKS: CareerTrack[] = [
  {
    id: 'ic-design',
    name: 'IC Design',
    segments: ['IC_DESIGN'],
    tagline: 'Turn a chip specification into silicon: logic and circuit design, verification, physical design and test.',
    education: 'Degree in electrical/electronic or computer engineering. A master’s helps for analog and mixed-signal design.',
    specialisations: [
      'RTL / digital design (Verilog, SystemVerilog)',
      'Design verification (UVM, coverage, formal)',
      'Physical design (floorplan, place & route, STA)',
      'DFT (scan, BIST, ATPG)',
      'Analog / mixed-signal and layout',
      'FPGA, firmware and post-silicon validation',
    ],
    jobKeywords: /\b(design|verification|rtl|asic|soc|physical design|dft|layout|analog|mixed[- ]signal|fpga|validation|silicon|firmware|cpu|gpu)\b/i,
    stages: [
      {
        title: 'Graduate / junior engineer',
        years: '0–2 years',
        what: 'Write testbenches and run regressions, fix lint/timing issues, validate first silicon under a senior engineer.',
        skills: ['Digital logic', 'Verilog / SystemVerilog basics', 'Linux, Python / Tcl scripting', 'Reading datasheets and specs'],
        roles: [r('Validation Engineer', 4050, 'validation-engineer'), r('Testing Engineer', 4850, 'testing-engineer', true)],
        note: { text: 'Industry-placement graduates (USM MRI3) start above RM4,000.', source: 'mida-talent' },
      },
      {
        title: 'Design / verification engineer',
        years: '2–5 years',
        what: 'Own a block end to end: design or verify it, close timing and coverage, and hand off to physical design or the lab.',
        skills: ['UVM methodology', 'Static timing analysis', 'EDA flows (Synopsys / Cadence / Siemens)', 'Low-power and clocking'],
        roles: [
          r('Hardware Design Engineer', 5350, 'hardware-design-engineer', true),
          r('Hardware Engineer', 5300, 'hardware-engineer', true),
          r('Development Engineer', 5800, 'development-engineer', true),
          r('Embedded Software Engineer', 6000, 'embedded-software-engineer'),
        ],
      },
      {
        title: 'Senior / staff engineer',
        years: '5–10 years',
        what: 'Lead a subsystem or a tape-out, set the verification or implementation strategy, mentor juniors, work with architects.',
        skills: ['Micro-architecture', 'Sign-off (timing, power, DFT)', 'Technical leadership', 'Customer / IP integration'],
        roles: [r('Staff Engineer', 9300, 'staff-engineer', true), r('Engineering Lead', 9800, 'engineering-lead', true)],
      },
      {
        title: 'Principal / architect / manager',
        years: '10+ years',
        what: 'Define chip architecture or run a design team and its schedule, budget and hiring.',
        skills: ['SoC architecture', 'Team and project leadership', 'Roadmaps and trade-offs'],
        roles: [
          r('Research and Development Manager', 6700, 'research-and-development-manager', true),
          r('Section Manager', 10000, 'section-manager', true),
          r('Engineering Project Manager', 10750, 'engineering-project-manager', true),
        ],
      },
    ],
    pathways: [
      { text: 'Arm and MIDA are running training programmes for 10,000 Malaysian IC design engineers.', source: 'mida-arm' },
      { text: 'USM’s MRI3 programme places final-year students with 27 industry partners.', source: 'mida-talent' },
    ],
  },
  {
    id: 'wafer-fab',
    name: 'Wafer Fab',
    segments: ['WAFER_FAB', 'MATERIALS_CHEMICALS'],
    tagline: 'Run and improve the cleanroom processes that build chips on silicon wafers: lithography, etch, deposition, implant.',
    education: 'Technicians: diploma or certificate in electronics/mechatronics. Engineers: degree in chemical, materials, electrical or mechanical engineering, or physics.',
    specialisations: ['Process engineering (litho, etch, thin film, diffusion)', 'Equipment engineering', 'Yield and defect analysis', 'Reliability and failure analysis', 'Facilities and gases/chemicals'],
    jobKeywords: /\b(process|equipment|fab|wafer|yield|etch|lithograph|deposition|thin film|diffusion|cleanroom|metrology|integration)\b/i,
    stages: [
      {
        title: 'Equipment / process technician',
        years: 'Entry (diploma)',
        what: 'Keep tools running, do preventive maintenance and first-line troubleshooting, follow process recipes.',
        skills: ['Cleanroom protocol', 'Mechanical / electrical troubleshooting', 'SPC charts', 'Safety (gases, chemicals)'],
        roles: [r('Technician', 2450, 'technician'), r('Equipment Technician', 2750, 'equipment-technician')],
      },
      {
        title: 'Process / equipment engineer',
        years: '0–5 years',
        what: 'Own a process step or tool set: improve uptime and yield, run experiments, handle excursions.',
        skills: ['Design of experiments', 'Statistical process control', 'Root-cause analysis (8D)', 'Semiconductor physics'],
        roles: [
          r('Process Engineer', 4650, 'process-engineer'),
          r('Process Development Engineer', 4800, 'process-development-engineer'),
          r('Equipment Engineer', 5400, 'equipment-engineer'),
          r('Reliability Engineer', 5650, 'reliability-engineer'),
        ],
      },
      {
        title: 'Senior engineer / section manager',
        years: '5+ years',
        what: 'Lead a module or area, drive yield programmes and new-tool qualification, manage engineers and technicians.',
        skills: ['Yield management', 'New process introduction', 'People leadership'],
        roles: [r('Program Manager', 9500, 'programme-manager', true), r('Section Manager', 10000, 'section-manager', true)],
      },
    ],
  },
  {
    id: 'packaging-test',
    name: 'Packaging & Test (OSAT)',
    segments: ['OSAT_ATP'],
    tagline: 'Assemble, package and test chips. Malaysia’s largest semiconductor employer base, from Penang to Melaka and Kedah.',
    education: 'Operators: SPM. Technicians: diploma/certificate. Engineers: degree in electrical, electronic, mechanical or manufacturing engineering.',
    specialisations: ['Assembly process (die attach, wire bond, flip chip, moulding)', 'Test engineering and test programs', 'Product and quality engineering', 'Advanced packaging (SiP, chiplets)'],
    jobKeywords: /\b(assembly|packag|test|product engineer|quality|reliability|manufacturing|production|operator|bond|failure analysis)\b/i,
    stages: [
      {
        title: 'Operator / technician',
        years: 'Entry',
        what: 'Run assembly and test equipment on the production line, handle material and basic maintenance.',
        skills: ['Line discipline and ESD', 'Machine set-up', 'Visual inspection'],
        roles: [
          r('Production Operator', 2050, 'production-operator'),
          r('Production Technician', 2500, 'production-technician'),
          r('Electronics Technician', 2600, 'electronics-technician'),
          r('Manufacturing Technician', 2850, 'manufacturing-technician'),
        ],
      },
      {
        title: 'Engineer',
        years: '0–5 years',
        what: 'Own a process, test platform or product: improve yield and cost, qualify new packages, handle customer quality issues.',
        skills: ['Test programs and ATE', 'Failure analysis', 'Lean / Six Sigma', 'Customer quality (8D)'],
        roles: [
          r('Manufacturing Engineer', 4800, 'manufacturing-engineer'),
          r('Testing Engineer', 4850, 'testing-engineer'),
          r('Quality Engineer', 4900, 'quality-engineer'),
          r('Product Engineer', 5150, 'product-engineer'),
        ],
      },
      {
        title: 'Supervisor / manager',
        years: '5+ years',
        what: 'Run a shift, a production area or the quality function.',
        skills: ['Production planning', 'Team leadership', 'Quality systems (IATF 16949, ISO 9001)'],
        roles: [
          r('Production Supervisor', 3350, 'production-supervisor'),
          r('Quality Assurance Manager', 8500, 'quality-assurance-manager'),
          r('Section Manager', 10000, 'section-manager', true),
        ],
      },
    ],
  },
  {
    id: 'equipment',
    name: 'Equipment & ATE',
    segments: ['ATE_EQUIPMENT'],
    tagline: 'Build, install and support the machines fabs and test floors run on, including automation and test systems made in Penang.',
    education: 'Degree or diploma in mechanical, mechatronics, electrical or electronic engineering.',
    specialisations: ['Field service and customer support', 'Applications engineering', 'Machine and automation design', 'Test system (ATE) development'],
    jobKeywords: /\b(field service|service engineer|application|equipment|automation|mechatronic|machine|tool|install)\b/i,
    stages: [
      {
        title: 'Field service technician',
        years: 'Entry (diploma)',
        what: 'Install and maintain tools at customer fabs and test floors.',
        skills: ['Electro-mechanical repair', 'Reading schematics', 'Customer communication'],
        roles: [r('Equipment Technician', 2750, 'equipment-technician'), r('Field Service Technician', 2900, 'field-service-technician')],
      },
      {
        title: 'Field service / applications engineer',
        years: '0–5 years',
        what: 'Bring up and tune tools, solve customer problems, demonstrate and customise systems.',
        skills: ['System integration', 'PLC / motion control', 'Data-driven troubleshooting'],
        roles: [
          r('Applications Engineer', 4150, 'applications-engineer'),
          r('Field Service Engineer', 4550, 'field-service-engineer'),
          r('Equipment Engineer', 5400, 'equipment-engineer'),
          r('Field Application Engineer', 5800, 'field-application-engineer'),
        ],
      },
      {
        title: 'Lead / project manager',
        years: '5+ years',
        what: 'Lead installs or product lines, manage key accounts and engineering teams.',
        skills: ['Project management', 'Key-account management', 'Technical leadership'],
        roles: [r('Engineering Lead', 9800, 'engineering-lead', true), r('Engineering Project Manager', 10750, 'engineering-project-manager', true)],
      },
    ],
  },
  {
    id: 'data-centres',
    name: 'Data Centres & AI',
    segments: ['DATA_CENTER_AI'],
    tagline: 'Operate the power, cooling and network of the hyperscale data centres growing in Johor and Selangor.',
    education: 'Degree or diploma in electrical, mechanical or computer engineering, or IT / networking.',
    specialisations: ['Critical facilities (power, cooling)', 'Network and infrastructure', 'Operations and NOC'],
    jobKeywords: /\b(data cent|facilit|critical|network|infrastructure|noc|electrical|mechanical|operations)\b/i,
    stages: [
      {
        title: 'Operations / support engineer',
        years: '0–3 years',
        what: 'Monitor systems, respond to incidents and do routine maintenance rounds.',
        skills: ['Electrical and HVAC basics', 'Networking (TCP/IP)', 'Shift operations'],
        roles: [r('Systems Support Engineer', 3500, 'systems-support-engineer'), r('Network Operations Centre Engineer', 3750, 'network-operations-centre-engineer')],
      },
      {
        title: 'Facilities / infrastructure engineer',
        years: '3–7 years',
        what: 'Own critical power, cooling or network systems and their upgrades.',
        skills: ['UPS, generators, chillers', 'Data-centre standards (Uptime tiers)', 'Network design'],
        roles: [
          r('Facilities Engineer', 5050, 'facilities-engineer'),
          r('Network Engineer', 5300, 'network-engineer'),
          r('Infrastructure Engineer', 5950, 'infrastructure-engineer'),
        ],
      },
      {
        title: 'Manager',
        years: '7+ years',
        what: 'Run a site or a technical function.',
        skills: ['Site operations', 'Vendor and budget management'],
        roles: [r('Facilities Manager', 9000, 'facilities-manager')],
      },
    ],
  },
];

export const jobstreetUrl = (slug: string) => `https://my.jobstreet.com/career-advice/role/${slug}/salary`;

export function stageRange(stage: CareerStage): [number, number] {
  const v = stage.roles.map((x) => x.rm);
  return [Math.min(...v), Math.max(...v)];
}
