// src/lib/filters.ts
// Pure filtering + aggregation helpers for the facility directory.
import { isLocalOwnership } from './segments';
import type { CompanyOwnership, IndustrySegment, SemiconductorFacility } from './types';

/** Empty arrays mean "no restriction" for that dimension. */
export interface FacilityFilters {
  query: string;
  segments: IndustrySegment[];
  states: string[];
  ownership: CompanyOwnership[];
  nssOnly: boolean;
}

export const EMPTY_FILTERS: FacilityFilters = {
  query: '',
  segments: [],
  states: [],
  ownership: [],
  nssOnly: false,
};

export function isFiltered(f: FacilityFilters): boolean {
  return f.query.trim() !== '' || f.segments.length > 0 || f.states.length > 0 || f.ownership.length > 0 || f.nssOnly;
}

export function activeFilterCount(f: FacilityFilters): number {
  return f.segments.length + f.states.length + f.ownership.length + (f.nssOnly ? 1 : 0);
}

function matchesQuery(item: SemiconductorFacility, q: string): boolean {
  const haystack = [
    item.name,
    item.parent_company,
    item.industrial_zone,
    item.state,
    item.address,
    ...item.capabilities,
  ]
    .filter(Boolean)
    .join(' \u0000 ')
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export function applyFilters(
  facilities: SemiconductorFacility[],
  f: FacilityFilters,
  ignore?: keyof FacilityFilters,
): SemiconductorFacility[] {
  return facilities.filter(
    (item) =>
      (ignore === 'segments' || f.segments.length === 0 || f.segments.includes(item.segment)) &&
      (ignore === 'states' || f.states.length === 0 || f.states.includes(item.state)) &&
      (ignore === 'ownership' || f.ownership.length === 0 || f.ownership.includes(item.ownership_type)) &&
      (ignore === 'nssOnly' || !f.nssOnly || item.is_nss_champion) &&
      (ignore === 'query' || f.query.trim() === '' || matchesQuery(item, f.query)),
  );
}

export function countBy<K extends string>(items: SemiconductorFacility[], key: (f: SemiconductorFacility) => K): Map<K, number> {
  const m = new Map<K, number>();
  for (const it of items) m.set(key(it), (m.get(key(it)) ?? 0) + 1);
  return m;
}

export interface EcosystemSummary {
  total: number;
  nssChampions: number;
  localShare: number;
  states: number;
  workforce: number;
}

export function summarize(items: SemiconductorFacility[]): EcosystemSummary {
  const local = items.filter((f) => isLocalOwnership(f.ownership_type)).length;
  return {
    total: items.length,
    nssChampions: items.filter((f) => f.is_nss_champion).length,
    localShare: items.length ? Math.round((local / items.length) * 100) : 0,
    states: new Set(items.map((f) => f.state)).size,
    workforce: items.reduce((sum, f) => sum + (f.estimated_workforce ?? 0), 0),
  };
}

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
