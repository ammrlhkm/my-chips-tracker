// src/lib/site.ts
// Public base URL for metadata, sitemap and social previews.
// NEXT_PUBLIC_SITE_URL wins; on Vercel fall back to the production domain.
const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelProd ? `https://${vercelProd}` : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE_NAME = 'MY Chips Tracker';

export const facilityPath = (slug: string) => `/facility/${encodeURIComponent(slug)}`;

/** Public GitHub repo; suggestions arrive as issues from the "suggest-company" form. */
export const REPO_URL = 'https://github.com/ammrlhkm/my-chips-tracker';

/** Link to the suggestion form, optionally pre-filled for a correction to an existing facility. */
export function suggestCompanyUrl(facility?: { name: string; slug: string }): string {
  const params = new URLSearchParams({ template: 'suggest-company.yml' });
  if (facility) {
    params.set('title', `[Correction] ${facility.name}`);
    params.set('company', facility.name);
    params.set('details', `Correction for ${SITE_URL}${facilityPath(facility.slug)}\n\nWhat is wrong / what should it say:\n`);
  }
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
