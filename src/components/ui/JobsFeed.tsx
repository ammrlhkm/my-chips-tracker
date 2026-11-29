// src/components/ui/JobsFeed.tsx
// Sidebar "Jobs" tab: every Malaysian opening of mapped companies, searchable.
// Data comes from /api/jobs (refreshed daily by the jobs agent), fetched when the tab opens.
'use client';

import { useEffect, useMemo, useState } from 'react';
import { Briefcase, ExternalLink, Search } from 'lucide-react';
import { domainOf, fetchJobs, postedLabel } from '@/lib/jobs';
import { timeAgo } from '@/lib/time';
import type { JobsData, SemiconductorFacility } from '@/lib/types';

interface JobsFeedProps {
  facilities: SemiconductorFacility[];
  onSelectFacility: (slug: string) => void;
}

const LIMIT = 150;

const isoDate = (posted: string | null) => (posted && /^\d{4}-\d{2}-\d{2}/.test(posted) ? posted : null);

export default function JobsFeed({ facilities, onSelectFacility }: JobsFeedProps) {
  const [data, setData] = useState<JobsData | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    fetchJobs().then(setData).catch(() => setFailed(true));
  }, []);

  // Company website domain → its facilities, to jump from a job to the map.
  const sitesByDomain = useMemo(() => {
    const m = new Map<string, SemiconductorFacility[]>();
    for (const f of facilities) {
      const d = domainOf(f.website_url);
      if (d) m.set(d, [...(m.get(d) ?? []), f]);
    }
    return m;
  }, [facilities]);

  const rows = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    return Object.values(data.companies)
      .flatMap((c) => c.jobs.map((j) => ({ ...j, company: c.name, domains: c.domains })))
      .filter((j) => !needle || `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(needle))
      // Newest first; undated / "30+ days ago" last.
      .sort((a, b) => (isoDate(b.posted) ?? '').localeCompare(isoDate(a.posted) ?? ''));
  }, [data, q]);

  const total = data ? Object.values(data.companies).reduce((n, c) => n + c.total, 0) : 0;
  const companies = data ? Object.values(data.companies).filter((c) => c.total > 0).length : 0;

  /** The company's site nearest the job: one whose state/city appears in the job location, else the first. */
  const siteFor = (domains: string[], location: string) => {
    const sites = domains.flatMap((d) => sitesByDomain.get(d) ?? []);
    const loc = location.toLowerCase();
    return sites.find((s) => loc.includes(s.state.toLowerCase())) ?? sites[0];
  };

  if (failed) return <p className="p-4 text-xs text-subtle">Jobs couldn&rsquo;t be loaded. Try again later.</p>;
  if (!data) return <p className="p-4 text-xs text-subtle">Loading jobs…</p>;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-2 border-b border-line p-3">
        <p className="text-[11px] text-subtle">
          {total.toLocaleString('en-MY')} openings in Malaysia at {companies} mapped companies, from their own job boards
          {data.updated && ` · updated ${timeAgo(data.updated)}`}.
        </p>
        <label className="flex items-center gap-2 rounded-md border border-line bg-panel-2 px-2.5 py-1.5 text-xs">
          <Search size={13} className="text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search role, company or city"
            className="w-full bg-transparent text-fg outline-none placeholder:text-subtle"
            aria-label="Search jobs"
          />
        </label>
      </div>
      <ul className="flex-1 divide-y divide-line overflow-y-auto">
        {rows.length === 0 && (
          <li className="flex flex-col items-center gap-2 px-4 py-10 text-center text-xs text-subtle">
            <Briefcase size={20} />
            {q ? 'No openings match your search.' : 'No openings listed right now.'}
          </li>
        )}
        {rows.slice(0, LIMIT).map((j) => {
          const site = siteFor(j.domains, j.location);
          return (
            <li key={j.url} className="px-3 py-2.5">
              <a href={j.url} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-2">
                <span className="text-xs font-semibold leading-snug text-fg group-hover:text-accent">{j.title}</span>
                <ExternalLink size={12} className="mt-0.5 shrink-0 text-subtle" />
              </a>
              <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-subtle">
                {site ? (
                  <button type="button" onClick={() => onSelectFacility(site.slug)} className="truncate text-left text-muted hover:text-accent hover:underline">
                    {j.company}
                  </button>
                ) : (
                  <span className="truncate text-muted">{j.company}</span>
                )}
                <span className="shrink-0">{postedLabel(j.posted)}</span>
              </div>
              <div className="truncate text-[11px] text-subtle">{j.location}</div>
            </li>
          );
        })}
        {rows.length > LIMIT && (
          <li className="px-3 py-3 text-center text-[11px] text-subtle">Showing {LIMIT} of {rows.length}. Search to narrow down.</li>
        )}
      </ul>
    </div>
  );
}
