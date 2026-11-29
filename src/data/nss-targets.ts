// src/data/nss-targets.ts
// NSS headline targets with SOURCED progress indicators, plus the curated
// press-release feed (data/nss_curated.json, rebuilt from MIDA by
// agents/scripts/fix_curated_nss_feed.py). /api/nss-milestones merges the
// news agent's rows (data/nss_news.json) on top.
//
// Rule: never invent progress. `progress_percent` is null unless an official
// figure (or a clearly labelled proxy from official figures) exists, and every
// indicator lists its sources.
import curated from '../../data/nss_curated.json';
import type { NSSGoalUpdate, NSSHeadlineTarget, NSSTargetCategory } from '@/lib/types';

export const NSS_DATA_AS_OF = '2026-11';

export const NSS_NEWS_FEED = curated as Record<NSSTargetCategory, NSSGoalUpdate[]>;

const MIDA = 'https://www.mida.gov.my/media-release/';

export const NSS_TARGETS: NSSHeadlineTarget[] = [
  {
    id: 'target-1',
    target_number: 1,
    title: 'Target 1: RM500 Billion Total Semiconductor Investment (DDI & FDI)',
    category: 'INVESTMENT_RM500B',
    phase: 'PHASE_1',
    phase_name: 'Phase 1: Building Foundations & Wafer Fabs',
    description: 'Attract RM500 billion in domestic and foreign direct investment across wafer fabs, advanced packaging and equipment.',
    metric_goal: 'RM500 Billion',
    current_achievement:
      'RM125.1 billion of approved E&E investment since 2024 (RM55.8B in 2024, RM28.5B in 2025, RM40.8B in Jan–Sep 2026). A proxy from MIDA figures, not an official NSS tally; 2024 includes months before the NSS launch.',
    progress_percent: 25,
    progress_is_proxy: true,
    achievement_sources: [
      { label: 'MIDA, 9M 2026 approved investments (17 Nov 2026)', url: `${MIDA}malaysia-records-rm350-4-billion-in-approved-investments-in-the-first-nine-months-of-2026-up-20-7/` },
      { label: 'MIDA, E&E 2025 figure (7 May 2026)', url: `${MIDA}mida-positions-talent-at-the-centre-of-malaysias-semiconductor-growth/` },
      { label: 'MIDA, E&E 2024 figure (5 Mar 2025)', url: `${MIDA}mida-and-arm-limited-forge-agreement-to-boost-malaysias-semiconductor-industry/` },
    ],
    lead_agency: 'MITI / MIDA',
    updates: NSS_NEWS_FEED.INVESTMENT_RM500B,
  },
  {
    id: 'target-2',
    target_number: 2,
    title: 'Target 2: 10 Local IC Champions (RM1B-4.7B Revenue) & 100 Related Firms',
    category: 'LOCAL_CHAMPIONS_10',
    phase: 'PHASE_2',
    phase_name: 'Phase 2: Moving to the Frontier (Fabless Integration)',
    description: 'Grow 10 Malaysian companies in IC design and advanced packaging to RM1–4.7 billion revenue, backed by 100 related local firms.',
    metric_goal: '10 Local Champions & 100 Related Firms',
    current_achievement:
      'No official count published yet. Recent MIDA-approved local projects include Greatech (RM322M), ViTrox (RM250M), UWC Technology (RM115.7M) and Onetest; GreatAsic runs a MIDA value-chain programme.',
    progress_percent: null,
    achievement_sources: [
      { label: 'MIDA, Q1 2026 approved investments', url: `${MIDA}malaysia-attracts-rm92-8-billion-in-q1-2026-approved-investments-expected-to-create-over-50000-new-jobs-domestic-investments-up-13/` },
      { label: 'MIDA, 1H 2026 approved investments', url: `${MIDA}malaysia-secures-rm218-5-billion-in-approved-investments-in-1h-2026-with-domestic-investment-in-manufacturing-up-23/` },
      { label: 'MIDA, 9M 2025 approved investments', url: `${MIDA}malaysias-rm285-2-billion-approved-investments-in-9m-2025-up-13-2-y-o-y-defies-global-headwinds-creates-over-150000-jobs/` },
    ],
    lead_agency: 'MITI / MIDA',
    updates: NSS_NEWS_FEED.LOCAL_CHAMPIONS_10,
  },
  {
    id: 'target-3',
    target_number: 3,
    title: 'Target 3: Develop Malaysia as a Global Semiconductor R&D Hub',
    category: 'GLOBAL_RD_HUB',
    phase: 'PHASE_3',
    phase_name: 'Phase 3: Innovating at the Frontier (R&D & IP)',
    description: 'Move up the value chain into semiconductor R&D, IC design and front-end technology.',
    metric_goal: 'World-Class R&D Hub',
    current_achievement:
      'No official measure published. Indicators: a RM12.9 billion semiconductor R&D expansion approved in Penang (Jan–Sep 2026), AIXTRON’s RM200M Global Centre of Excellence, and the national Arm IC-design partnership (Mar 2025).',
    progress_percent: null,
    achievement_sources: [
      { label: 'MIDA, 9M 2026 approved investments', url: `${MIDA}malaysia-records-rm350-4-billion-in-approved-investments-in-the-first-nine-months-of-2026-up-20-7/` },
      { label: 'MIDA, Q1 2026 approved investments', url: `${MIDA}malaysia-attracts-rm92-8-billion-in-q1-2026-approved-investments-expected-to-create-over-50000-new-jobs-domestic-investments-up-13/` },
      { label: 'MIDA and Arm agreement (5 Mar 2025)', url: `${MIDA}mida-and-arm-limited-forge-agreement-to-boost-malaysias-semiconductor-industry/` },
    ],
    lead_agency: 'MITI / MIDA / MOSTI',
    updates: NSS_NEWS_FEED.GLOBAL_RD_HUB,
  },
  {
    id: 'target-4',
    target_number: 4,
    title: 'Target 4: Train and Upskill 60,000 High-Skilled Engineers by 2030',
    category: 'TALENT_60K_ENGINEERS',
    phase: 'PHASE_1',
    phase_name: 'Phase 1-3 Core Engine: Talent Development',
    description: 'Train and upskill 60,000 high-skilled Malaysian engineers for the semiconductor industry by 2030.',
    metric_goal: '60,000 High-Skilled Engineers',
    current_achievement:
      'No official count of engineers trained so far. Programmes under way: Arm will train up to 10,000 IC-design engineers over four years; the K-Youth programme has trained 8,000+ young Malaysians since 2021.',
    progress_percent: null,
    achievement_sources: [
      { label: 'MIDA, talent at SEMICON SEA 2026 (7 May 2026)', url: `${MIDA}mida-positions-talent-at-the-centre-of-malaysias-semiconductor-growth/` },
    ],
    lead_agency: 'MITI / MOHE / MIDA',
    updates: NSS_NEWS_FEED.TALENT_60K_ENGINEERS,
  },
  {
    id: 'target-5',
    target_number: 5,
    title: 'Target 5: RM25 Billion Targeted Fiscal Support & Incentives',
    category: 'FISCAL_INCENTIVE_RM25B',
    phase: 'PHASE_1',
    phase_name: 'Phase 1 & 2: Fiscal Support Framework',
    description: 'Deploy RM25 billion in targeted government fiscal support and incentives for NSS projects.',
    metric_goal: 'RM25 Billion Fiscal Framework',
    current_achievement:
      'No official figure on how much has been committed. The outcome-based New Incentive Framework for manufacturing took effect on 1 March 2026.',
    progress_percent: null,
    achievement_sources: [
      { label: 'MIDA, New Incentive Framework (30 Jan 2026)', url: `${MIDA}mida-stands-ready-to-implement-new-outcome-based-incentive-framework-from-1-march/` },
    ],
    lead_agency: 'Ministry of Finance / MITI / MIDA',
    updates: NSS_NEWS_FEED.FISCAL_INCENTIVE_RM25B,
  },
];
