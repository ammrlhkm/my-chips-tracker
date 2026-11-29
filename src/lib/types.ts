// src/lib/types.ts
// Domain types shared by API routes and UI. Enum values mirror the Postgres
// ENUMs `industry_segment` and `company_ownership`.

export const INDUSTRY_SEGMENTS = [
  'IC_DESIGN',
  'WAFER_FAB',
  'OSAT_ATP',
  'ATE_EQUIPMENT',
  'MATERIALS_CHEMICALS',
  'R_AND_D_ACADEMIA',
  'DATA_CENTER_AI',
] as const;
export type IndustrySegment = (typeof INDUSTRY_SEGMENTS)[number];

export const COMPANY_OWNERSHIPS = ['LOCAL_MNC', 'LOCAL_SME_STARTUP', 'FOREIGN_MNC'] as const;
export type CompanyOwnership = (typeof COMPANY_OWNERSHIPS)[number];

/** Countries on the map. Malaysia is the tracker's focus; Singapore sites appear in "MY + SG" mode. */
export const COUNTRIES = ['MY', 'SG'] as const;
export type Country = (typeof COUNTRIES)[number];

export interface SemiconductorFacility {
  id: string;
  name: string;
  slug: string;
  country: Country;
  parent_company?: string;
  ownership_type: CompanyOwnership;
  segment: IndustrySegment;
  address: string;
  state: string;
  industrial_zone?: string;
  longitude: number;
  latitude: number;
  description?: string;
  website_url?: string;
  google_maps_url: string;
  year_established?: number;
  estimated_workforce?: number;
  capabilities: string[];
  is_nss_champion: boolean;
}

/** Properties carried on each GeoJSON feature returned by /api/facilities. */
export type FacilityFeatureProperties = Omit<SemiconductorFacility, 'longitude' | 'latitude'>;
export type FacilityFeatureCollection = GeoJSON.FeatureCollection<GeoJSON.Point, FacilityFeatureProperties>;

export type NSSPhase = 'PHASE_1' | 'PHASE_2' | 'PHASE_3';

export const NSS_TARGET_CATEGORIES = [
  'INVESTMENT_RM500B',
  'LOCAL_CHAMPIONS_10',
  'GLOBAL_RD_HUB',
  'TALENT_60K_ENGINEERS',
  'FISCAL_INCENTIVE_RM25B',
] as const;
export type NSSTargetCategory = (typeof NSS_TARGET_CATEGORIES)[number];

export interface NSSGoalUpdate {
  id: string;
  date: string;
  title: string;
  summary: string;
  source_name: string;
  source_url: string;
  facility_slug?: string;
  entity_linked?: string;
}

export interface NSSHeadlineTarget {
  id: string;
  target_number: number;
  title: string;
  category: NSSTargetCategory;
  phase: NSSPhase;
  phase_name: string;
  description: string;
  metric_goal: string;
  current_achievement: string;
  /** null = no official figure published (never estimate). */
  progress_percent: number | null;
  /** true when progress_percent is derived from official figures rather than reported. */
  progress_is_proxy?: boolean;
  achievement_sources?: { label: string; url: string }[];
  lead_agency: string;
  updates: NSSGoalUpdate[];
}

/** One opening from a company's own job board (written daily by agents/jobs_pipeline.py). */
export interface JobPosting {
  title: string;
  location: string;
  /** ISO date, or Workday's relative text ("Posted 3 Days Ago"), or null. */
  posted: string | null;
  url: string;
}

export interface CompanyJobs {
  name: string;
  /** Website domains this entry covers (matched against facility.website_url). */
  domains: string[];
  careers_url: string;
  jobs: JobPosting[];
  /** Malaysian openings found (jobs[] is capped). */
  total: number;
  source?: string;
  stale?: boolean;
}

export interface JobsData {
  updated: string | null;
  companies: Record<string, CompanyJobs>;
}

export interface ApiError {
  error: string;
}
