// src/lib/site.ts
// Public base URL for metadata, sitemap and social previews.
// NEXT_PUBLIC_SITE_URL wins; on Vercel fall back to the production domain.
const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercelProd ? `https://${vercelProd}` : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE_NAME = 'MY Chips Tracker';

export const facilityPath = (slug: string) => `/facility/${encodeURIComponent(slug)}`;
