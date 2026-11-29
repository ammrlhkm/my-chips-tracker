// src/lib/jobs.ts
// Client helpers for the jobs data: one cached fetch, lookup by website domain.
import type { CompanyJobs, JobsData, SemiconductorFacility } from './types';

let pending: Promise<JobsData> | null = null;

/** Fetch /api/jobs once per page load (shared by the drawer and the Jobs tab). */
export function fetchJobs(): Promise<JobsData> {
  pending ??= fetch('/api/jobs')
    .then((r) => (r.ok ? (r.json() as Promise<JobsData>) : Promise.reject(new Error(`HTTP ${r.status}`))))
    .catch((err) => {
      pending = null; // allow a retry
      throw err;
    });
  return pending;
}

export function domainOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

/** The jobs entry covering this facility's company (by website domain), if any. */
export function jobsForFacility(data: JobsData, facility: SemiconductorFacility): CompanyJobs | null {
  const domain = domainOf(facility.website_url);
  if (!domain) return null;
  return Object.values(data.companies).find((c) => c.domains.includes(domain)) ?? null;
}

/** Workday gives "Posted 3 Days Ago"; others an ISO date. */
export function postedLabel(posted: string | null): string | null {
  if (!posted) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(posted)) {
    return new Date(posted).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  return posted.replace(/^Posted\s+/i, '');
}
