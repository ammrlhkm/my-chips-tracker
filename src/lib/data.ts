// src/lib/data.ts
// Server-side data loaders shared by the page (SSR/ISR) and API routes.
import 'server-only';
import { NSS_TARGETS } from '@/data/nss-targets';
import { normalizeFacilityRow } from './facilities';
import { getSupabase } from './supabase/server';
import type { NSSGoalUpdate, NSSHeadlineTarget, SemiconductorFacility } from './types';

export type LoadResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

export async function loadFacilities(): Promise<LoadResult<SemiconductorFacility[]>> {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error: 'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    };
  }

  const { data, error } = await supabase.rpc('get_facilities_geojson');
  if (error) {
    console.error('[loadFacilities] Supabase RPC error:', error);
    return { ok: false, status: 502, error: `Database query failed: ${error.message}` };
  }

  const rows = Array.isArray(data) ? (data as Record<string, unknown>[]) : [];
  const facilities = rows
    .map(normalizeFacilityRow)
    .filter((f): f is SemiconductorFacility => f !== null)
    .sort((a, b) => a.name.localeCompare(b.name));
  return { ok: true, data: facilities };
}

/**
 * Only first-party government press releases are merged automatically from
 * the pipeline's `nss_news_updates` table; everything else needs curation.
 */
const VERIFIED_SOURCE_PATTERN = /\/media-release\//;

function dateValue(d: string): number {
  const t = Date.parse(d);
  return Number.isNaN(t) ? -Infinity : t;
}

function byDateDesc(a: NSSGoalUpdate, b: NSSGoalUpdate): number {
  return dateValue(b.date) - dateValue(a.date);
}

export async function loadNssTargets(): Promise<NSSHeadlineTarget[]> {
  const baseline = NSS_TARGETS.map((t) => ({ ...t, updates: [...t.updates].sort(byDateDesc) }));
  const supabase = getSupabase();
  if (!supabase) return baseline;

  const { data, error } = await supabase
    .from('nss_news_updates')
    .select('id, nss_target, date, title, summary, source_name, source_url, entity_linked, facility_slug')
    .order('created_at', { ascending: false })
    .limit(500);

  if (error || !data) {
    if (error) console.error('[loadNssTargets] falling back to baseline:', error.message);
    return baseline;
  }

  return baseline.map((target) => {
    const known = new Set(target.updates.map((u) => u.source_url));
    const live: NSSGoalUpdate[] = data
      .filter((row) => row.nss_target === target.category && row.source_url && VERIFIED_SOURCE_PATTERN.test(row.source_url))
      .filter((row) => !known.has(row.source_url) && known.add(row.source_url))
      .map((row) => ({
        id: String(row.id),
        date: row.date || 'Recent',
        title: row.title,
        summary: row.summary ?? '',
        source_name: row.source_name || 'MIDA Media Release',
        source_url: row.source_url,
        entity_linked: row.entity_linked ?? undefined,
        facility_slug: row.facility_slug ?? undefined,
      }));
    return { ...target, updates: [...live, ...target.updates].sort(byDateDesc) };
  });
}
