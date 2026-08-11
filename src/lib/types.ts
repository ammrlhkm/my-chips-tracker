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
  year_established?: number;
  estimated_workforce?: number;
  capabilities: string[];
  is_nss_champion: boolean;
}

export interface FacilityGeoJSONProperties extends Omit<SemiconductorFacility, 'longitude' | 'latitude'> {}
