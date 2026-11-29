// src/app/facility/[slug]/page.tsx
// One static page per facility: same interactive tracker, opened on that facility,
// with its own title, description, canonical URL, JSON-LD and social preview card.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import EcosystemTracker from '@/components/EcosystemTracker';
import { loadAgentStatus, loadFacilities, loadNssTargets } from '@/lib/data';
import { OWNERSHIP_LABELS, SEGMENTS } from '@/lib/segments';
import { facilityPath, SITE_URL } from '@/lib/site';
import type { SemiconductorFacility } from '@/lib/types';

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

async function findFacility(slug: string): Promise<SemiconductorFacility | null> {
  const result = await loadFacilities();
  return result.ok ? (result.data.find((f) => f.slug === slug) ?? null) : null;
}

export async function generateStaticParams() {
  const result = await loadFacilities();
  return result.ok ? result.data.map((f) => ({ slug: f.slug })) : [];
}

function describe(f: SemiconductorFacility): string {
  const where = [f.industrial_zone, f.state].filter(Boolean).join(', ');
  const lead = `${SEGMENTS[f.segment].label} facility in ${where} (${OWNERSHIP_LABELS[f.ownership_type]}).`;
  const text = f.description ? `${lead} ${f.description}` : lead;
  return text.length > 200 ? `${text.slice(0, 197).trimEnd()}…` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await findFacility((await params).slug);
  if (!f) return {};
  const title = `${f.name}, ${f.state}`;
  const description = describe(f);
  const url = facilityPath(f.slug);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function FacilityPage({ params }: Props) {
  const { slug } = await params;
  const [result, status, nssTargets] = await Promise.all([loadFacilities(), loadAgentStatus(), loadNssTargets()]);
  const facilities = result.ok ? result.data : [];
  const f = facilities.find((x) => x.slug === slug);
  if (!f) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: f.name,
    description: f.description,
    url: `${SITE_URL}${facilityPath(f.slug)}`,
    address: { '@type': 'PostalAddress', streetAddress: f.address, addressRegion: f.state, addressCountry: f.country },
    geo: { '@type': 'GeoCoordinates', latitude: f.latitude, longitude: f.longitude },
    ...(f.website_url ? { sameAs: [f.website_url] } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped cannot break out of the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <EcosystemTracker
        initialFacilities={facilities}
        loadError={null}
        lastUpdated={status?.last_run ?? null}
        initialSlug={f.slug}
        nssTargets={nssTargets}
      />
    </>
  );
}
