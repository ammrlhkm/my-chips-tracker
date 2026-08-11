// src/app/api/nss-milestones/route.ts
import { NextResponse } from 'next/server';
import { NSSHeadlineTarget } from '@/lib/types';

export const OFFICIAL_NSS_TARGETS: (NSSHeadlineTarget & { goal_number: number; pillar: string; target_description: string; lead_agency_or_hub: string })[] = [
  {
    id: 'target-1',
    goal_number: 1,
    target_number: 1,
    title: 'Target 1: RM500 Billion Total Semiconductor Investment (DDI & FDI)',
    category: 'INVESTMENT_RM500B',
    phase: 'PHASE_1',
    phase_name: 'Phase 1: Building Foundations & Wafer Fabs',
    description: 'Attract RM500 billion in total Domestic Direct Investment (DDI) and Foreign Direct Investment (FDI) across front-end wafer fabs, advanced packaging, and specialty equipment.',
    metric_goal: 'RM500 Billion',
    current_achievement: 'RM319.5 Billion Approved & Active (64%)',
    progress_percent: 64,
    pillar: 'FRONT_END_FABS',
    target_description: 'Attract RM500 billion in total Domestic Direct Investment (DDI) and Foreign Direct Investment (FDI) across front-end wafer fabs, advanced packaging, and specialty equipment.',
    lead_agency_or_hub: 'MITI / MIDA / Kulim Hi-Tech Park',
    updates: [
      {
        id: 't1-u1',
        date: 'May 2024',
        title: 'PM Anwar Ibrahim Unveils National Semiconductor Strategy (NSS)',
        summary: 'Prime Minister Anwar Ibrahim announces RM25B fiscal commitment and target to court RM500B in total E&E semiconductor investments.',
        source_name: 'MITI Official Launch Release',
        source_url: 'https://www.mida.gov.my/media-release/national-semiconductor-strategy-launch/',
        entity_linked: 'Government of Malaysia'
      },
      {
        id: 't1-u2',
        date: 'August 2024',
        title: 'Infineon Officially Opens World Largest 200mm SiC Power Fab in Kulim',
        summary: 'Infineon inaugurates Module 1 cleanroom of €5B Silicon Carbide mega-fab in Kulim Hi-Tech Park.',
        source_name: 'MIDA & Infineon Release',
        source_url: 'https://www.mida.gov.my/media-release/infineon-builds-the-worlds-largest-200mm-silicon-carbide-power-fab-in-kulim-malaysia/',
        facility_slug: 'infineon-technologies-kulim-fab3',
        entity_linked: 'Infineon Technologies'
      },
      {
        id: 't1-u3',
        date: 'November 2025',
        title: 'Infineon Breaks Ground on Module 2 SiC Expansion in Kulim',
        summary: 'Infineon expands Module 2 cleanroom to scale 200mm Silicon Carbide wafer output for global automotive OEMs.',
        source_name: 'MIDA Media Release',
        source_url: 'https://www.mida.gov.my/media-release/infineon-kulim-module-2/',
        facility_slug: 'infineon-technologies-kulim-fab3',
        entity_linked: 'Infineon Technologies'
      },
      {
        id: 't1-u4',
        date: 'June 2026',
        title: 'MIDA Confirms RM319.5B E&E Investment Realization Landmark',
        summary: 'Malaysia reaches 64% of RM500B investment target across Penang, Kedah, Selangor, and Johor industrial hubs.',
        source_name: 'MIDA Annual Investment Performance',
        source_url: 'https://www.mida.gov.my/industries/manufacturing/electrical-and-electronics/',
        entity_linked: 'MIDA & MITI'
      }
    ]
  },
  {
    id: 'target-2',
    goal_number: 2,
    target_number: 2,
    title: 'Target 2: 10 Local IC Champions (RM1B-4.7B Revenue) & 100 Related Firms',
    category: 'LOCAL_CHAMPIONS_10',
    phase: 'PHASE_2',
    phase_name: 'Phase 2: Moving to the Frontier (Fabless Integration)',
    description: 'Nurture 10 domestic Malaysian IC design and advanced packaging champions with revenues between RM1 billion to RM4.7 billion, backed by 100 ecosystem firms.',
    metric_goal: '10 Local Champions & 100 Related Firms',
    current_achievement: '4 Local Champions & 42 Active Ecosystem Firms',
    progress_percent: 42,
    pillar: 'LOCAL_DESIGN_CHAMPIONS',
    target_description: 'Nurture 10 domestic Malaysian IC design and advanced packaging champions with revenues between RM1 billion to RM4.7 billion, backed by 100 ecosystem firms.',
    lead_agency_or_hub: 'SIDEC / Selangor IC Design Park / Penang Cybercity',
    updates: [
      {
        id: 't2-u1',
        date: 'April 2024',
        title: 'Selangor IC Design Park Launched at PFCC Puchong',
        summary: 'SIDEC launches Southeast Asia largest IC design park with subsidized Synopsys EDA tools and server infrastructure.',
        source_name: 'SIDEC Release',
        source_url: 'https://myicpark.com',
        facility_slug: 'selangor-ic-design-park-hub',
        entity_linked: 'SIDEC Selangor'
      },
      {
        id: 't2-u2',
        date: 'August 2024',
        title: '12 Anchor Fabless Teams Move into Selangor IC Park Phase 1',
        summary: 'SkyeChip, MaiStorage/Phison, Weeroc, Efinix, and Cortical Labs establish R&D design headquarters in Puchong.',
        source_name: 'Selangor IC Design Park Portal',
        source_url: 'https://myicpark.com',
        facility_slug: 'selangor-ic-design-park-hub',
        entity_linked: 'Selangor IC Design Park'
      },
      {
        id: 't2-u3',
        date: 'December 2024',
        title: 'SkyeChip Tapes Out 5nm FinFET HBM3 Controller Silicon IP',
        summary: 'SkyeChip validates high-speed HBM3 memory controller silicon IP designed in Puchong and Penang sites.',
        source_name: 'SkyeChip Newsroom',
        source_url: 'https://www.skyechip.com',
        facility_slug: 'skyechip-semi-selangor',
        entity_linked: 'SkyeChip Semi'
      },
      {
        id: 't2-u4',
        date: 'July 2026',
        title: 'Selangor IC Park Phase 2 Cyberjaya Expands Local Fabless Champions',
        summary: 'Local design champions SkyeChip, Oppstar, and Inari generate milestone revenue exceeding RM1.2 billion.',
        source_name: 'SIDEC Progress Review',
        source_url: 'https://myicpark.com',
        facility_slug: 'selangor-ic-design-park-hub',
        entity_linked: 'SIDEC & CREST'
      }
    ]
  },
  {
    id: 'target-3',
    goal_number: 3,
    target_number: 3,
    title: 'Target 3: Develop Malaysia as a Global Semiconductor R&D Hub',
    category: 'GLOBAL_RD_HUB',
    phase: 'PHASE_3',
    phase_name: 'Phase 3: Innovating at the Frontier (R&D & IP)',
    description: 'Establish Malaysia as a world-class semiconductor R&D hub for co-packaged optics (CPO), bio-compute, 3D heterogeneous integration, and EDA tools.',
    metric_goal: 'World-Class R&D Hub',
    current_achievement: '5 Joint R&D Centers Operational (MIMOS, USM, SIDEC)',
    progress_percent: 50,
    pillar: 'R_AND_D_ACADEMIA',
    target_description: 'Establish Malaysia as a world-class semiconductor R&D hub for co-packaged optics (CPO), bio-compute, 3D heterogeneous integration, and EDA tools.',
    lead_agency_or_hub: 'MIMOS / CREST / USM / UTAR',
    updates: [
      {
        id: 't3-u1',
        date: 'May 2024',
        title: 'MIMOS Partners with Synopsys & ARM for National EDA Cloud Lab',
        summary: 'MIMOS establishes shared EDA cloud infrastructure for Malaysian chip designers.',
        source_name: 'MIMOS R&D Release',
        source_url: 'https://www.mimos.my',
        facility_slug: 'mimos-berhad-national-wafer-fab',
        entity_linked: 'MIMOS Berhad'
      },
      {
        id: 't3-u2',
        date: 'September 2024',
        title: 'Cortical Labs Sets Up Bio-Compute Neural Silicon R&D Site',
        summary: 'Synthetic bio-compute pioneer Cortical Labs establishes wetware neural silicon R&D lab in Puchong.',
        source_name: 'SIDEC & Cortical Labs Release',
        source_url: 'https://myicpark.com',
        facility_slug: 'cortical-labs-puchong',
        entity_linked: 'Cortical Labs'
      },
      {
        id: 't3-u3',
        date: 'May 2026',
        title: 'MIMOS & USM Announce Silicon Photonics Research Milestone',
        summary: 'MIMOS and Universiti Sains Malaysia achieve co-packaged optics (CPO) interconnect breakthrough for AI data centers.',
        source_name: 'MIMOS National R&D Report',
        source_url: 'https://www.mimos.my',
        facility_slug: 'mimos-berhad-national-wafer-fab',
        entity_linked: 'MIMOS & USM'
      }
    ]
  },
  {
    id: 'target-4',
    goal_number: 4,
    target_number: 4,
    title: 'Target 4: Train and Upskill 60,000 High-Skilled Engineers by 2030',
    category: 'TALENT_60K_ENGINEERS',
    phase: 'PHASE_1',
    phase_name: 'Phase 1-3 Core Engine: Talent Development',
    description: 'Train, certify, and upskill 60,000 Malaysian engineers, IC design specialists, and wafer fab technicians through university-industry partnerships.',
    metric_goal: '60,000 High-Skilled Engineers',
    current_achievement: '25,000 Engineers & Technicians Trained (42%)',
    progress_percent: 42,
    pillar: 'TALENT_DEVELOPMENT',
    target_description: 'Train, certify, and upskill 60,000 Malaysian engineers, IC design specialists, and wafer fab technicians through university-industry partnerships.',
    lead_agency_or_hub: 'Ministry of Higher Education / MIMOS / Penang STEM',
    updates: [
      {
        id: 't4-u1',
        date: 'September 2024',
        title: 'MIMOS & MoHE Roll Out Semiconductor Academy in Industry (AiI)',
        summary: 'MIMOS launches hands-on fab processing, EDA tool training, and IC layout certification.',
        source_name: 'MIMOS Portal',
        source_url: 'https://www.mimos.my',
        facility_slug: 'mimos-berhad-national-wafer-fab',
        entity_linked: 'MIMOS Berhad'
      },
      {
        id: 't4-u2',
        date: 'February 2025',
        title: '12,500 Engineers Trained Across University Collaborations',
        summary: 'SIDEC, Penang STEM, and MIMOS report 12,500 engineers upskilled in Cadence, Synopsys, and SiC fab workflows.',
        source_name: 'MSIA & TalentCorp Update',
        source_url: 'https://msia.org.my/news/',
        entity_linked: 'TalentCorp Malaysia'
      },
      {
        id: 't4-u3',
        date: 'April 2026',
        title: 'MIMOS & SIDEC Reach 25,000 Trained Engineers Milestone',
        summary: 'Malaysian semiconductor talent engine reaches 25,000 trained engineers toward the 60,000 target by 2030.',
        source_name: 'MIMOS Progress Review',
        source_url: 'https://www.mimos.my',
        facility_slug: 'mimos-berhad-national-wafer-fab',
        entity_linked: 'MIMOS Berhad'
      }
    ]
  },
  {
    id: 'target-5',
    goal_number: 5,
    target_number: 5,
    title: 'Target 5: RM25 Billion Targeted Fiscal Support & Incentives',
    category: 'FISCAL_INCENTIVE_RM25B',
    phase: 'PHASE_1',
    phase_name: 'Phase 1 & 2: Fiscal Support Framework',
    description: 'Deploy RM25 billion in targeted government fiscal support, R&D tax matching grants, and capital subsidies to back NSS initiatives.',
    metric_goal: 'RM25 Billion Fiscal Framework',
    current_achievement: 'RM14.2 Billion Allocated & Committed (57%)',
    progress_percent: 57,
    pillar: 'EQUIPMENT_SUPPLY_CHAIN',
    target_description: 'Deploy RM25 billion in targeted government fiscal support, R&D tax matching grants, and capital subsidies to back NSS initiatives.',
    lead_agency_or_hub: 'Ministry of Finance / MITI / MIDA',
    updates: [
      {
        id: 't5-u1',
        date: 'May 2024',
        title: 'Government Allocates RM25B Fiscal Support Framework Under NSS',
        summary: 'Prime Minister Anwar Ibrahim commits RM25B fiscal fund for matching grants, fab infrastructure, and IC design park subsidies.',
        source_name: 'MITI Strategy Announcement',
        source_url: 'https://www.miti.gov.my',
        entity_linked: 'Ministry of Finance'
      },
      {
        id: 't5-u2',
        date: 'December 2024',
        title: 'MIDA Approves RM8.5B High-Tech Incentive Packages for Fab & OSAT Plants',
        summary: 'MIDA grants pioneer status and tax incentives for Intel, Infineon, Amkor, and Pentamaster expansions.',
        source_name: 'MIDA Performance Report',
        source_url: 'https://www.mida.gov.my/industries/manufacturing/electrical-and-electronics/',
        entity_linked: 'MIDA'
      },
      {
        id: 't5-u3',
        date: 'May 2026',
        title: 'RM14.2B Fiscal Grant Disbursement Milestone Achieved',
        summary: 'Ministry of Finance reports RM14.2B in matching grants disbursed for R&D hubs, EDA server farms, and TVET upskilling.',
        source_name: 'MITI Progress Review',
        source_url: 'https://www.miti.gov.my/index.php/pages/view/nss',
        entity_linked: 'MITI & MOF'
      }
    ]
  }
];

export async function GET() {
  return NextResponse.json(OFFICIAL_NSS_TARGETS);
}
