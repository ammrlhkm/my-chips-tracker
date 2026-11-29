// src/lib/data.ts
// Server-side data loaders shared by the static pages and API routes.
import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NSS_TARGETS } from '@/data/nss-targets';
import newsSources from '../../config/news-sources.json';
import { normalizeFacilityRow } from './facilities';
import type { JobsData, NSSGoalUpdate, NSSHeadlineTarget, SemiconductorFacility } from './types';

export type LoadResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

/** All data lives in data/*.json, committed by the news agent; read at build time. */
const DATA_DIR = path.join(process.cwd(), 'data');

async function readJson(file: string): Promise<unknown[] | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(path.join(DATA_DIR, file), 'utf8'));
    return Array.isArray(parsed) ? parsed : null;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') console.error(`[data] failed to read data/${file}:`, err);
    return null;
  }
}

function toFacilities(rows: Record<string, unknown>[]): SemiconductorFacility[] {
  return rows
    .map(normalizeFacilityRow)
    .filter((f): f is SemiconductorFacility => f !== null)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function loadFacilities(): Promise<LoadResult<SemiconductorFacility[]>> {
  const rows = await readJson('facilities.json');
  if (!rows) return { ok: false, status: 503, error: 'Data file data/facilities.json is missing or invalid.' };
  return { ok: true, data: toFacilities(rows as Record<string, unknown>[]) };
}

/**
 * Live news is shown only from hosts configured in config/news-sources.json
 * (official agencies + vetted press feeds), never arbitrary URLs.
 */
const TRUSTED_HOSTS = new Set(
  newsSources.sources.map((s) => new URL(s.url).hostname.replace(/^www\./, '')),
);

function isTrustedSource(url: string): boolean {
  try {
    return TRUSTED_HOSTS.has(new URL(url).hostname.replace(/^www\./, ''));
  } catch {
    return false;
  }
}

function dateValue(d: string): number {
  const t = Date.parse(d);
  return Number.isNaN(t) ? -Infinity : t;
}

function byDateDesc(a: NSSGoalUpdate, b: NSSGoalUpdate): number {
  return dateValue(b.date) - dateValue(a.date);
}

interface NewsRow {
  id?: string | number;
  nss_target: string;
  date?: string | null;
  title: string;
  summary?: string | null;
  source_name?: string | null;
  source_url: string;
  entity_linked?: string | null;
  facility_slug?: string | null;
}

async function loadNewsRows(): Promise<NewsRow[]> {
  return ((await readJson('nss_news.json')) ?? []) as NewsRow[];
}

export async function loadNssTargets(): Promise<NSSHeadlineTarget[]> {
  const data = await loadNewsRows();
  // Curated items borrow the agent's facility link for the same article when they have none.
  const slugByUrl = new Map(
    data.filter((r) => r.facility_slug).map((r) => [r.source_url.replace(/\/$/, ''), r.facility_slug as string]),
  );
  const baseline = NSS_TARGETS.map((t) => ({
    ...t,
    updates: t.updates
      .map((u) => (u.facility_slug ? u : { ...u, facility_slug: slugByUrl.get(u.source_url.replace(/\/$/, '')) }))
      .sort(byDateDesc),
  }));

  // Curated URLs win everywhere, even if live data filed them under another target.
  const known = new Set(baseline.flatMap((t) => t.updates.map((u) => u.source_url.replace(/\/$/, ''))));
  const isNew = (url: string) => {
    const key = url.replace(/\/$/, '');
    if (known.has(key)) return false;
    known.add(key);
    return true;
  };

  return baseline.map((target) => {
    const live: NSSGoalUpdate[] = data
      .filter((row) => row.nss_target === target.category && row.source_url && isTrustedSource(row.source_url))
      .filter((row) => isNew(row.source_url))
      .map((row) => ({
        id: String(row.id ?? row.source_url),
        date: row.date || 'Recent',
        title: row.title,
        summary: row.summary ?? '',
        source_name: row.source_name || 'News',
        source_url: row.source_url,
        entity_linked: row.entity_linked ?? undefined,
        facility_slug: row.facility_slug ?? undefined,
      }));
    return { ...target, updates: [...live, ...target.updates].sort(byDateDesc) };
  });
}

export interface AgentStatus {
  last_run: string;
  provider: string;
  news: number;
  linked: number;
  new_by_source?: Record<string, number>;
}

/** Written by the news agent after each run. */
export async function loadAgentStatus(): Promise<AgentStatus | null> {
  try {
    return JSON.parse(await readFile(path.join(DATA_DIR, 'agent_status.json'), 'utf8')) as AgentStatus;
  } catch {
    return null;
  }
}

/** Careers pages + Malaysian openings (data/jobs.json, refreshed daily by the jobs agent). */
export async function loadJobs(): Promise<JobsData> {
  try {
    return JSON.parse(await readFile(path.join(DATA_DIR, 'jobs.json'), 'utf8')) as JobsData;
  } catch {
    return { updated: null, companies: {} };
  }
}
