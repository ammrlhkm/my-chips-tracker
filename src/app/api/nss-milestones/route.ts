// src/app/api/nss-milestones/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { NSSHeadlineTarget, NSSGoalUpdate } from '@/lib/types';

export const COMPREHENSIVE_NSS_NEWS_FEED: Record<string, NSSGoalUpdate[]> = {
  INVESTMENT_RM500B: [
    {
      id: 't1-1',
      date: 'May 2024',
      title: 'MIDA, FMM and Bintang Capital Unite to Transform Malaysia Semiconductor Ecosystem',
      summary: 'MIDA partners with FMM and Bintang Capital to accelerate industrial co-investment and supply chain localization under the National Semiconductor Strategy.',
      source_name: 'MIDA Official Press Release',
      source_url: 'https://www.mida.gov.my/media-release/mida-fmm-and-bintang-capital-unite-to-transform-malaysias-semiconductor-industry/',
      entity_linked: 'MIDA & FMM'
    },
    {
      id: 't1-2',
      date: 'August 2024',
      title: 'MKS Instruments Celebrates Opening of Semiconductor Supercenter Factory in Penang',
      summary: 'MKS Instruments inaugurates major supercenter facility in Penang to supply advanced precision equipment for global wafer fabs.',
      source_name: 'MIDA Press Release',
      source_url: 'https://www.mida.gov.my/media-release/mks-celebrates-opening-of-supercenter-factory-in-malaysia-strengthening-semiconductor-manufacturing-capabilities/',
      facility_slug: 'mks-instruments-penang',
      entity_linked: 'MKS Instruments'
    },
    {
      id: 't1-3',
      date: 'October 2024',
      title: 'Chipbond Technology Strengthens Malaysia Advanced Semiconductor Ecosystem in Penang',
      summary: 'Taiwan Chipbond Technology establishes advanced bumping and wafer-level chip-scale packaging (WLCSP) facility in Penang.',
      source_name: 'MIDA Press Release',
      source_url: 'https://www.mida.gov.my/media-release/chipbond-technology-strengthens-malaysias-advanced-semiconductor-ecosystem-with-new-penang-facility/',
      facility_slug: 'chipbond-technology-penang',
      entity_linked: 'Chipbond Technology'
    },
    {
      id: 't1-4',
      date: 'November 2024',
      title: 'TF-AMD Expands Advanced OSAT & Packaging Presence in Penang',
      summary: 'TF-AMD expands microelectronic assembly and test packaging facility in Penang, creating over 3,000 high-tech jobs.',
      source_name: 'MIDA Official Press Release',
      source_url: 'https://www.mida.gov.my/media-release/tf-amd-expands-its-presence-in-malaysia-with-new-manufacturing-site/',
      facility_slug: 'tf-amd-penang',
      entity_linked: 'TF-AMD Microelectronics'
    },
    {
      id: 't1-5',
      date: 'January 2025',
      title: 'ELNA PCB Deepens Roots in Penang with RM1 Billion Semiconductor Substrate Expansion Plan',
      summary: 'ELNA PCB invests RM1 billion in high-density multi-layer printed circuit board and substrate manufacturing in Penang.',
      source_name: 'MIDA Official Press Release',
      source_url: 'https://www.mida.gov.my/media-release/elna-pcb-deepens-root-in-penang-with-rm1-billion-expansion-plan/',
      facility_slug: 'elna-pcb-penang',
      entity_linked: 'ELNA PCB'
    },
    {
      id: 't1-6',
      date: 'March 2025',
      title: 'ROHM Wako Expands Power Semiconductor Capacity with RM910M Kelantan Plant',
      summary: 'ROHM Wako expands diode and power transistor manufacturing cleanroom facility in Kelantan.',
      source_name: 'MIDA Press Release',
      source_url: 'https://www.mida.gov.my/media-release/rohm-wako-to-increase-production-capacity-in-rm910-million-new-kelantan-facility/',
      facility_slug: 'rohm-wako-kelantan',
      entity_linked: 'ROHM Wako'
    },
    {
      id: 't1-7',
      date: 'July 2025',
      title: 'JHT Semiconductor Launches State-of-the-Art Manufacturing Facility in Penang',
      summary: 'JHT Semiconductor opens high-tech production plant in Penang dedicated to advanced semiconductor equipment assembly.',
      source_name: 'MIDA Official Press Release',
      source_url: 'https://www.mida.gov.my/media-release/jht-semiconductor-launches-state-of-the-art-manufacturing-facility-in-penang/',
      facility_slug: 'jht-semiconductor-penang',
      entity_linked: 'JHT Semiconductor'
    },
    {
      id: 't1-8',
      date: 'December 2025',
      title: 'Zhuhai CosMX Announces RM1 Billion Investment for Manufacturing Plant in Kedah',
      summary: 'Zhuhai CosMX invests RM1B in expanded high-tech manufacturing plant in Kedah, driving regional supply chain integration.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/zhuhai-cosmx-announces-rm1-billion-investment-for-first-manufacturing-plant-in-kedah-malaysia/',
      entity_linked: 'Zhuhai CosMX'
    },
    {
      id: 't1-9',
      date: 'May 2026',
      title: 'MIDA Anchors Malaysia as Strategic Semiconductor Partner under Johor-Singapore SEZ',
      summary: 'MIDA establishes Johor-Singapore Special Economic Zone framework for high-tech semiconductor packaging and logistics.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/mida-anchors-malaysia-as-a-strategic-semiconductor-supply-chain-partner-under-johor-singapore-sez/',
      entity_linked: 'MIDA & JS-SEZ'
    }
  ],
  LOCAL_CHAMPIONS_10: [
    {
      id: 't2-1',
      date: 'April 2024',
      title: 'MIDA GreatASIC Value Chain Programme Strengthens Malaysia Semiconductor Ecosystem',
      summary: 'MIDA launches GreatASIC program to integrate local fabless IC design startups with global wafer foundries.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/mida-greatasic-value-chain-programme-strengthens-malaysias-semiconductor-ecosystem-through-strategic-industry-collaboration/',
      entity_linked: 'MIDA GreatASIC'
    },
    {
      id: 't2-2',
      date: 'August 2024',
      title: 'MIDA and ARM Limited Forge Agreement to Boost Malaysia Semiconductor Industry',
      summary: 'MIDA partners with ARM Limited to provide domestic fabless IC design startups with licensed IP cores and EDA architecture.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/mida-and-arm-limited-forge-agreement-to-boost-malaysias-semiconductor-industry/',
      entity_linked: 'MIDA & ARM'
    },
    {
      id: 't2-3',
      date: 'November 2024',
      title: 'JF Technology Establishes Test Contacting Centre of Excellence in Selangor (RM40M)',
      summary: 'Malaysian test socket pioneer JF Technology invests RM40 million in Selangor R&D hub for high-frequency 5G/6G IC test contactors.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/jf-technology-announced-the-establishment-of-test-contacting-centre-of-excellence-in-selangor-with-an-investment-of-rm40-million/',
      facility_slug: 'jf-technology-selangor',
      entity_linked: 'JF Technology'
    },
    {
      id: 't2-4',
      date: 'February 2025',
      title: 'Winner Sky Technology Celebrates Grand Opening of New Manufacturing Facility in Penang',
      summary: 'Domestic technology champion opens precision equipment manufacturing plant in Penang.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/winner-sky-technology-celebrates-grand-opening-of-new-manufacturing-facility-in-penang/',
      entity_linked: 'Winner Sky Technology'
    },
    {
      id: 't2-5',
      date: 'June 2025',
      title: 'Government, Banking and Industry Unite to Advance Melaka Semiconductor Future',
      summary: 'Strategic tripartite initiative advances Melaka electronic manufacturing and IC design ecosystem capabilities.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/government-banking-and-industry-unite-to-advance-melakas-semiconductor-future/',
      entity_linked: 'Melaka Semiconductor Cluster'
    }
  ],
  GLOBAL_RD_HUB: [
    {
      id: 't3-1',
      date: 'May 2024',
      title: 'Syntiant Launches Ultra-Low Power AI Chip R&D and Manufacturing Campus in Penang',
      summary: 'Syntiant doubles production capacity and creates 800 high-tech jobs for edge-AI neural processing IC design.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/syntiant-launches-new-manufacturing-and-rd-campus-in-penang-doubling-production-capacity-and-creating-800-high-tech-jobs/',
      facility_slug: 'syntiant-penang',
      entity_linked: 'Syntiant AI'
    },
    {
      id: 't3-2',
      date: 'August 2024',
      title: 'Congatec Expands Penang R&D Presence for Embedded Computing Architecture',
      summary: 'Congatec expands R&D engineering team in Penang for computer-on-modules (COM) and industrial embedded computing.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/congatec-expands-penang-rd-presence-anchoring-high-value-embedded-computing-capabilities-in-malaysia/',
      facility_slug: 'congatec-penang',
      entity_linked: 'Congatec'
    },
    {
      id: 't3-3',
      date: 'November 2024',
      title: 'AMD Expands R&D Footprint in Malaysia with State-of-the-Art Design Center',
      summary: 'AMD expands physical design and chiplet validation team in Penang.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/amd-expands-rd-footprint-with-state-of-the-art-malaysian-facility/',
      facility_slug: 'amd-penang-rd',
      entity_linked: 'AMD Malaysia'
    },
    {
      id: 't3-4',
      date: 'March 2025',
      title: 'Aixtron New MOCVD Wafer Fab Equipment Facility in Penang',
      summary: 'Aixtron establishes MOCVD semiconductor equipment hub in Penang for wide-bandgap SiC & GaN epitaxial deposition.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/aixrons-new-facility-in-penang-reinforces-malaysias-position-as-important-hub-for-advanced-semiconductor-manufacturing/',
      facility_slug: 'aixtron-penang',
      entity_linked: 'Aixtron'
    },
    {
      id: 't3-5',
      date: 'May 2026',
      title: 'SEMICON Southeast Asia 2026 Officially Launches in Kuala Lumpur',
      summary: 'MIDA and SEMI host premier semiconductor trade show highlighting global shifts in wafer fab and OSAT supply chains.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/semicon-southeast-asia-2026-officially-launches-in-kuala-lumpur-highlighting-shifts-in-global-semiconductor-supply-chains/',
      entity_linked: 'SEMI & MIDA'
    }
  ],
  TALENT_60K_ENGINEERS: [
    {
      id: 't4-1',
      date: 'September 2024',
      title: 'MIDA Positions Talent at the Centre of Malaysia Semiconductor Growth',
      summary: 'MIDA launches national talent engine initiative to train 60,000 engineers and fab technicians by 2030.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/mida-positions-talent-at-the-centre-of-malaysias-semiconductor-growth/',
      entity_linked: 'MIDA Talent Strategy'
    },
    {
      id: 't4-2',
      date: 'December 2024',
      title: 'Micron Technology Invests RM1 Million to Support Research & Scholarships at Local Universities',
      summary: 'Micron funds university microelectronics research grants and postgraduate scholarships across USM, UTAR, and UKM.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/micron-invests-rm1-million-to-support-research-at-local-universities/',
      facility_slug: 'micron-technology-penang',
      entity_linked: 'Micron Technology'
    },
    {
      id: 't4-3',
      date: 'February 2025',
      title: 'Ray Tech Establishes Smart Industrial X-Ray Inspection Plant in Johor',
      summary: 'Ray Tech invests in Johor facility with dedicated workforce upskilling program in precision inspection hardware.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/ray-tech-malaysia-sdn-bhd-establishes-its-state-of-the-art-smart-industrial-x-ray-inspection-specialist-plant-in-johor-malaysia/',
      entity_linked: 'Ray Tech Malaysia'
    },
    {
      id: 't4-4',
      date: 'August 2025',
      title: 'AEM System-Level Semiconductor Test Handler Plant Expands Talent Hub in Penang',
      summary: 'AEM expands Penang manufacturing plant creating 300+ advanced test engineering jobs.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/aem-to-create-over-300-additional-jobs-with-the-expansion-of-its-singapore-malaysian-and-the-us-operations/',
      facility_slug: 'aem-microtronics-penang',
      entity_linked: 'AEM Holdings'
    },
    {
      id: 't4-5',
      date: 'April 2026',
      title: 'Feytech Inks Partnership to Address Critical High-Tech Talent Gap',
      summary: 'Industry partnership establishes hands-on TVET and engineering upskilling academy for EV & semiconductor sectors.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/feytech-inks-the-first-cauto-partnership-to-address-critical-automotive-talent-gap-for-ev-era/',
      entity_linked: 'MIDA & Feytech'
    }
  ],
  FISCAL_INCENTIVE_RM25B: [
    {
      id: 't5-1',
      date: 'May 2024',
      title: 'Bosch Malaysia Sets Up New Semiconductor Test & Assembly Plant in Penang',
      summary: 'Bosch leverages pioneer status incentives to expand semiconductor test and assembly operations in Bayan Lepas.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/bosch-malaysia-to-set-up-new-plant-in-penang/',
      facility_slug: 'bosch-bayan-lepas',
      entity_linked: 'Bosch Malaysia'
    },
    {
      id: 't5-2',
      date: 'October 2024',
      title: 'Ferrotec Quartz & Silicon Semiconductor Material Plant Groundbreaking in Kedah',
      summary: 'Ferrotec leverages pioneer status incentives for new quartz and silicon material processing plant in Kulim Hi-Tech Park.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/ferrotec-holds-groundbreaking-ceremony-for-its-new-factory-in-kedah-malaysia/',
      facility_slug: 'ferrotec-kulim',
      entity_linked: 'Ferrotec Manufacturing'
    },
    {
      id: 't5-3',
      date: 'May 2025',
      title: 'Simmtech Sustio Completes RM326 Million Phase 2 Substrate & Packaging Expansion',
      summary: 'Simmtech completes RM326M expansion for high-density IC substrate and memory packaging in Batu Kawan under MIDA tax incentives.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/sustio-a-simmtech-group-company-completes-its-rm326-million-phase-2-expansion/',
      facility_slug: 'sustio-simmtech-batu-kawan',
      entity_linked: 'Simmtech Sustio'
    },
    {
      id: 't5-4',
      date: 'May 2026',
      title: 'MIDA Outcome-Based Incentive Framework Implementation',
      summary: 'Ministry of Investment, Trade and Industry (MITI) and MIDA deploy outcome-based tax incentives under the RM25B fiscal support plan.',
      source_name: 'MIDA Media Release',
      source_url: 'https://www.mida.gov.my/media-release/mida-stands-ready-to-implement-new-outcome-based-incentive-framework-from-1-march/',
      entity_linked: 'MIDA Fiscal Framework'
    }
  ]
};

export const BASE_TARGETS: (NSSHeadlineTarget & { goal_number: number; pillar: string; target_description: string; lead_agency_or_hub: string })[] = [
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
    updates: COMPREHENSIVE_NSS_NEWS_FEED.INVESTMENT_RM500B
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
    updates: COMPREHENSIVE_NSS_NEWS_FEED.LOCAL_CHAMPIONS_10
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
    updates: COMPREHENSIVE_NSS_NEWS_FEED.GLOBAL_RD_HUB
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
    updates: COMPREHENSIVE_NSS_NEWS_FEED.TALENT_60K_ENGINEERS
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
    updates: COMPREHENSIVE_NSS_NEWS_FEED.FISCAL_INCENTIVE_RM25B
  }
];

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && key) {
    try {
      const supabase = createClient(url, key);
      const { data, error } = await supabase
        .from('nss_news_updates')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const mergedTargets = BASE_TARGETS.map((target) => {
          const fetchedForTarget = data.filter((d) => d.nss_target === target.category && d.source_url && d.source_url.includes('/media-release/'));
          if (fetchedForTarget.length > 0) {
            const formatted = fetchedForTarget.map((item, idx) => ({
              id: item.id || `dyn-${idx}`,
              date: item.date || 'Recent',
              title: item.title,
              summary: item.summary,
              source_name: item.source_name || 'MIDA Official Media Release',
              source_url: item.source_url,
              entity_linked: item.entity_linked || 'Malaysian Semiconductor Ecosystem',
              facility_slug: item.facility_slug
            }));
            return { ...target, updates: [...formatted, ...target.updates] };
          }
          return target;
        });
        return NextResponse.json(mergedTargets);
      }
    } catch {
      // Fall back to BASE_TARGETS if Supabase table is offline
    }
  }

  return NextResponse.json(BASE_TARGETS);
}
