// src/app/careers/page.tsx
// Static career roadmap page: tracks by sector (IC design first), stages, skills and
// sourced salary figures (src/data/careers.ts). Live openings load on demand from /api/jobs.
import type { Metadata } from 'next';
import CareerRoadmap from '@/components/careers/CareerRoadmap';
import { loadFacilities } from '@/lib/data';
import { domainOf } from '@/lib/jobs';

export const metadata: Metadata = {
  title: 'Semiconductor career roadmap & salaries in Malaysia',
  description:
    'Career paths in IC design, wafer fabs, packaging & test, equipment and data centres in Malaysia: stages, skills and published salary statistics (JobStreet, DOSM, MIDA).',
  alternates: { canonical: '/careers' },
  openGraph: {
    title: 'Semiconductor career roadmap & salaries in Malaysia',
    description: 'IC design first: career stages, skills and published monthly salary figures, plus live openings at mapped companies.',
    url: '/careers',
  },
};

export default async function CareersPage() {
  const result = await loadFacilities();
  // Malaysia only: the roadmap, salaries and jobs are Malaysian.
  const facilities = (result.ok ? result.data : []).filter((f) => f.country === 'MY');
  const countBySegment = facilities.reduce<Record<string, number>>((m, f) => ({ ...m, [f.segment]: (m[f.segment] ?? 0) + 1 }), {});
  // Company website domain → segments of its mapped sites, so openings can be matched to a track.
  const segmentsByDomain: Record<string, string[]> = {};
  for (const f of facilities) {
    const d = domainOf(f.website_url);
    if (d) segmentsByDomain[d] = [...new Set([...(segmentsByDomain[d] ?? []), f.segment])];
  }
  return <CareerRoadmap countBySegment={countBySegment} segmentsByDomain={segmentsByDomain} />;
}
