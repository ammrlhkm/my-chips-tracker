// src/lib/types.ts

export type IndustrySegment = 
  | 'IC_DESIGN'
  | 'WAFER_FAB'
  | 'OSAT_ATP'
  | 'ATE_EQUIPMENT'
  | 'MATERIALS_CHEMICALS'
  | 'R_AND_D_ACADEMIA'
  | 'DATA_CENTER_AI';

export type CompanyOwnership = 
  | 'LOCAL_MNC'
  | 'LOCAL_SME_STARTUP'
  | 'FOREIGN_MNC';

export interface SemiconductorFacility {
  id: string;
  name: string;
  slug: string;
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
  google_maps_url?: string;
  year_established?: number;
  estimated_workforce?: number;
  capabilities: string[];
  is_nss_champion: boolean;
  nss_milestones?: NSSMilestone[];
}

export type NSSPhase = 'PHASE_1' | 'PHASE_2' | 'PHASE_3';

export type NSSTargetCategory =
  | 'INVESTMENT_RM500B'
  | 'LOCAL_CHAMPIONS_10'
  | 'GLOBAL_RD_HUB'
  | 'TALENT_60K_ENGINEERS'
  | 'FISCAL_INCENTIVE_RM25B';

export interface NSSMilestone {
  id: string;
  facility_id?: string;
  facility_slug?: string;
  initiative_name: string;
  pillar: string;
  target_objective: string;
  current_progress: string;
  status: string;
  source_document: string;
  source_url?: string;
  last_updated?: string;
}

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
  progress_percent: number;
  updates: NSSGoalUpdate[];
}

// Backward compatibility alias
export interface NSSGoalPillar extends NSSHeadlineTarget {
  goal_number: number;
  pillar: string;
  target_description: string;
  lead_agency_or_hub: string;
}

export interface FacilityGeoJSONProperties extends Omit<SemiconductorFacility, 'longitude' | 'latitude'> {}
