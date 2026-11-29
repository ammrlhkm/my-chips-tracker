// src/components/ui/FacilityJobs.tsx
// Drawer section: the company's careers page and its current Malaysian openings
// (from data/jobs.json via /api/jobs, fetched once on demand).
'use client';

import { useEffect, useState } from 'react';
import { Briefcase, ExternalLink } from 'lucide-react';
import { fetchJobs, jobsForFacility, postedLabel } from '@/lib/jobs';
import type { CompanyJobs, SemiconductorFacility } from '@/lib/types';

const SHOWN = 5;

interface FacilityJobsProps {
  facility: SemiconductorFacility;
}

export default function FacilityJobs({ facility }: FacilityJobsProps) {
  const [entry, setEntry] = useState<CompanyJobs | null | undefined>(undefined); // undefined = loading

  useEffect(() => {
    let alive = true;
    fetchJobs()
      .then((data) => alive && setEntry(jobsForFacility(data, facility)))
      .catch(() => alive && setEntry(null));
    return () => {
      alive = false;
    };
  }, [facility]);

  if (entry === undefined || entry === null) return null; // loading, or no careers info for this company

  // Openings at or near this site first (location text mentions its state or zone).
  const here = [facility.state, facility.industrial_zone?.split(' ')[0]].filter(Boolean).map((s) => s!.toLowerCase());
  const jobs = [...entry.jobs].sort(
    (a, b) => Number(here.some((h) => b.location.toLowerCase().includes(h))) - Number(here.some((h) => a.location.toLowerCase().includes(h))),
  );

  return (
    <section className="space-y-2">
      <h3 className="flex flex-wrap items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
        <Briefcase size={14} className="text-accent" /> Careers
        {entry.source && <span className="font-normal normal-case tracking-normal">· {entry.total} opening{entry.total === 1 ? '' : 's'} in Malaysia</span>}
      </h3>

      {jobs.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line">
          {jobs.slice(0, SHOWN).map((j) => (
            <li key={j.url}>
              <a href={j.url} target="_blank" rel="noopener noreferrer" className="block px-3 py-2 text-xs hover:bg-panel-2">
                <span className="line-clamp-2 font-medium text-fg">{j.title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-subtle">
                  {j.location}
                  {postedLabel(j.posted) && ` · ${postedLabel(j.posted)}`}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {entry.source && entry.total === 0 && <p className="text-xs text-subtle">No Malaysian openings listed right now.</p>}

      <a
        href={entry.careers_url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
      >
        {entry.total > SHOWN ? `See all ${entry.total} openings` : 'Careers page'} <ExternalLink size={12} />
      </a>
    </section>
  );
}
