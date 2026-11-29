// src/lib/csv.ts
import type { SemiconductorFacility } from './types';

const COLUMNS: [header: string, get: (f: SemiconductorFacility) => unknown][] = [
  ['ID', (f) => f.id],
  ['Name', (f) => f.name],
  ['Slug', (f) => f.slug],
  ['Parent Company', (f) => f.parent_company],
  ['Segment', (f) => f.segment],
  ['Ownership Type', (f) => f.ownership_type],
  ['State', (f) => f.state],
  ['Country', (f) => (f.country === 'SG' ? 'Singapore' : 'Malaysia')],
  ['Industrial Zone', (f) => f.industrial_zone],
  ['Address', (f) => f.address],
  ['Latitude', (f) => f.latitude],
  ['Longitude', (f) => f.longitude],
  ['Year Established', (f) => f.year_established],
  ['Estimated Workforce', (f) => f.estimated_workforce],
  ['NSS Champion', (f) => (f.is_nss_champion ? 'TRUE' : 'FALSE')],
  ['Capabilities', (f) => f.capabilities.join('; ')],
  ['Website URL', (f) => f.website_url],
  ['Google Maps URL', (f) => f.google_maps_url],
];

function escapeCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let s = String(value);
  // Neutralise spreadsheet formula injection (=, +, -, @ at cell start).
  if (/^[=+\-@\t\r]/.test(s) && typeof value === 'string') s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function facilitiesToCsv(facilities: SemiconductorFacility[]): string {
  const header = COLUMNS.map(([h]) => h).join(',');
  const rows = facilities.map((f) => COLUMNS.map(([, get]) => escapeCell(get(f))).join(','));
  return [header, ...rows].join('\r\n');
}

export function downloadCsv(facilities: SemiconductorFacility[], basename = 'malaysia_semiconductor_facilities'): void {
  if (facilities.length === 0) return;
  // BOM so Excel detects UTF-8.
  const blob = new Blob(['﻿', facilitiesToCsv(facilities)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${basename}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
