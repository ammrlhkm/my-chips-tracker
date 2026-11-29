// src/lib/facilities.ts
// Pure helpers for normalising raw Supabase rows / GeoJSON features into
// strongly-typed facilities. Safe to import from server and client code.
import {
  COMPANY_OWNERSHIPS,
  INDUSTRY_SEGMENTS,
  type CompanyOwnership,
  type FacilityFeatureCollection,
  type IndustrySegment,
  type SemiconductorFacility,
} from './types';

type Raw = Record<string, unknown>;

const str = (v: unknown): string | undefined => {
  if (v === null || v === undefined) return undefined;
  const s = String(v).trim();
  return s === '' ? undefined : s;
};

const num = (v: unknown): number | undefined => {
  if (v === null || v === undefined || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

/**
 * Capabilities are kebab-case tags ("rtl-verification"). Normalise casing and
 * separators, drop segment codes ("IC_DESIGN" duplicates the segment badge), dedupe.
 */
function cleanCapabilities(caps: string[]): string[] {
  const segments = new Set<string>(INDUSTRY_SEGMENTS);
  const out = caps
    .filter((c) => !segments.has(c.trim().toUpperCase()))
    .map((c) => c.trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''))
    .filter(Boolean);
  return [...new Set(out)];
}

function parseCapabilities(v: unknown): string[] {
  return cleanCapabilities(rawCapabilities(v));
}

function rawCapabilities(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === 'string' && v.trim()) {
    const s = v.trim();
    if (s.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(s);
        if (Array.isArray(parsed)) return parsed.map(String);
      } catch {
        /* fall through */
      }
    }
    // Postgres text[] literal: {a,b,"c d"}
    if (s.startsWith('{') && s.endsWith('}')) {
      return s
        .slice(1, -1)
        .split(',')
        .map((x) => x.replace(/^"|"$/g, '').trim())
        .filter(Boolean);
    }
    return [s];
  }
  return [];
}

function asSegment(v: unknown): IndustrySegment {
  return (INDUSTRY_SEGMENTS as readonly string[]).includes(String(v)) ? (v as IndustrySegment) : 'OSAT_ATP';
}

function asOwnership(v: unknown): CompanyOwnership {
  return (COMPANY_OWNERSHIPS as readonly string[]).includes(String(v)) ? (v as CompanyOwnership) : 'LOCAL_MNC';
}

export function googleMapsUrl(f: Pick<SemiconductorFacility, 'latitude' | 'longitude' | 'address' | 'name' | 'state'>): string {
  if (f.latitude && f.longitude) {
    return `https://www.google.com/maps/search/?api=1&query=${f.latitude},${f.longitude}`;
  }
  const q = [f.address || f.name, f.state, 'Malaysia'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

/**
 * Normalise a row from the `get_facilities_geojson` RPC. The row carries a
 * `geojson` Point (preferred) and/or plain longitude/latitude columns.
 * Returns null when the row has no usable coordinates.
 */
export function normalizeFacilityRow(row: Raw): SemiconductorFacility | null {
  const geo = row.geojson as { coordinates?: unknown[] } | string | null | undefined;
  let coords: unknown[] | undefined;
  if (typeof geo === 'string') {
    try {
      coords = (JSON.parse(geo) as { coordinates?: unknown[] }).coordinates;
    } catch {
      coords = undefined;
    }
  } else {
    coords = geo?.coordinates;
  }

  const longitude = num(coords?.[0]) ?? num(row.longitude);
  const latitude = num(coords?.[1]) ?? num(row.latitude);
  if (longitude === undefined || latitude === undefined || (longitude === 0 && latitude === 0)) return null;

  const name = str(row.name) ?? 'Unnamed facility';
  const slug = str(row.slug) ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const base = {
    id: str(row.id) ?? slug,
    name,
    slug,
    country: (row.country === 'SG' ? 'SG' : 'MY') as SemiconductorFacility['country'],
    parent_company: str(row.parent_company),
    ownership_type: asOwnership(row.ownership_type ?? row.company_ownership),
    segment: asSegment(row.segment ?? row.industry_segment),
    address: str(row.address) ?? '',
    state: str(row.state) ?? 'Unknown',
    industrial_zone: str(row.industrial_zone),
    longitude,
    latitude,
    description: str(row.description),
    website_url: str(row.website_url),
    year_established: num(row.year_established),
    estimated_workforce: num(row.estimated_workforce),
    capabilities: parseCapabilities(row.capabilities),
    is_nss_champion: row.is_nss_champion === true || row.is_nss_champion === 'true',
  };
  return { ...base, google_maps_url: str(row.google_maps_url) ?? googleMapsUrl(base) };
}

export function toFeatureCollection(facilities: SemiconductorFacility[]): FacilityFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: facilities.map(({ longitude, latitude, ...properties }) => ({
      type: 'Feature',
      id: properties.id,
      geometry: { type: 'Point', coordinates: [longitude, latitude] },
      properties,
    })),
  };
}

export function fromFeatureCollection(fc: FacilityFeatureCollection): SemiconductorFacility[] {
  return fc.features.map((f) => ({
    ...f.properties,
    longitude: f.geometry.coordinates[0],
    latitude: f.geometry.coordinates[1],
  }));
}
