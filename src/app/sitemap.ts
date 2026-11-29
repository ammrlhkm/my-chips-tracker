// src/app/sitemap.ts → /sitemap.xml: home page + one page per facility.
import type { MetadataRoute } from 'next';
import { loadAgentStatus, loadFacilities } from '@/lib/data';
import { facilityPath, SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [result, status] = await Promise.all([loadFacilities(), loadAgentStatus()]);
  const updated = status?.last_run ? new Date(status.last_run) : new Date();
  const facilities = result.ok ? result.data : [];
  return [
    { url: SITE_URL, lastModified: updated, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/careers`, lastModified: updated, changeFrequency: 'monthly', priority: 0.8 },
    ...facilities.map((f) => ({
      url: `${SITE_URL}${facilityPath(f.slug)}`,
      lastModified: updated,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}
