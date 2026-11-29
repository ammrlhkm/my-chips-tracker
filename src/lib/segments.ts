// src/lib/segments.ts
// Single source of truth for segment / ownership labels and colours.
// Segment colours are mandated by CLAUDE.md — change them there first.
import type { CompanyOwnership, IndustrySegment } from './types';

export interface SegmentMeta {
  label: string;
  /** Compact label for chips. */
  short: string;
  color: string;
}

export const SEGMENTS: Record<IndustrySegment, SegmentMeta> = {
  IC_DESIGN: { label: 'IC Design', short: 'IC Design', color: '#9333ea' },
  WAFER_FAB: { label: 'Wafer Fab', short: 'Wafer Fab', color: '#2563eb' },
  OSAT_ATP: { label: 'OSAT / Packaging', short: 'OSAT', color: '#059669' },
  ATE_EQUIPMENT: { label: 'ATE / Equipment', short: 'Equipment', color: '#d97706' },
  MATERIALS_CHEMICALS: { label: 'Materials & Chemicals', short: 'Materials', color: '#e11d48' },
  R_AND_D_ACADEMIA: { label: 'R&D / Academia', short: 'R&D', color: '#4f46e5' },
  DATA_CENTER_AI: { label: 'Data Center & AI', short: 'Data Centres', color: '#0891b2' },
};

export const FALLBACK_SEGMENT_COLOR = '#64748b';

export const OWNERSHIP_LABELS: Record<CompanyOwnership, string> = {
  FOREIGN_MNC: 'Foreign MNC',
  LOCAL_MNC: 'Local MNC',
  LOCAL_SME_STARTUP: 'Local SME / Startup',
};

export function isLocalOwnership(o: CompanyOwnership): boolean {
  return o === 'LOCAL_MNC' || o === 'LOCAL_SME_STARTUP';
}

/** [[west, south], [east, north]] — Peninsular + East Malaysia. */
export const MALAYSIA_BOUNDS: [[number, number], [number, number]] = [
  [99.6, 0.8],
  [119.3, 7.5],
];

export function isInMalaysia(lng: number, lat: number): boolean {
  const [[w, s], [e, n]] = MALAYSIA_BOUNDS;
  return lng >= w && lng <= e && lat >= s && lat <= n;
}
