// src/app/facility/[slug]/opengraph-image.tsx
// Per-facility social preview card (1200x630), generated at build time.
import { ImageResponse } from 'next/og';
import { loadFacilities } from '@/lib/data';
import { OWNERSHIP_LABELS, SEGMENTS } from '@/lib/segments';

export const alt = 'Facility on the Malaysia Semiconductor Ecosystem Tracker';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export async function generateStaticParams() {
  const result = await loadFacilities();
  return result.ok ? result.data.map((f) => ({ slug: f.slug })) : [];
}

export default async function FacilityOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await loadFacilities();
  const f = result.ok ? result.data.find((x) => x.slug === slug) : undefined;
  const seg = f ? SEGMENTS[f.segment] : null;
  const color = seg?.color ?? '#fbbf24';
  const name = f?.name ?? 'Malaysia Semiconductor Ecosystem';
  const facts = f
    ? [
        f.year_established ? [String(f.year_established), 'established'] : null,
        f.estimated_workforce ? [f.estimated_workforce.toLocaleString('en-US'), 'est. workforce'] : null,
        [OWNERSHIP_LABELS[f.ownership_type], 'ownership'],
      ].filter((x): x is string[] => x !== null)
    : [];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 72px',
          background: `radial-gradient(circle at 88% 12%, ${color}55 0%, #060a13 58%)`,
          color: '#e9eef8',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, color: '#fbbf24', letterSpacing: 2 }}>
            <div style={{ display: 'flex', width: 14, height: 14, borderRadius: 999, background: '#34d399' }} />
            MY CHIPS TRACKER
          </div>
          {f?.is_nss_champion && (
            <div style={{ display: 'flex', fontSize: 22, padding: '8px 18px', borderRadius: 999, border: '2px solid #fbbf24', color: '#fbbf24' }}>
              NSS champion
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {seg && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, color: '#cbd5e1' }}>
              <div style={{ display: 'flex', width: 22, height: 22, borderRadius: 999, background: color, boxShadow: `0 0 18px ${color}` }} />
              {seg.label}
            </div>
          )}
          <div style={{ display: 'flex', fontSize: name.length > 40 ? 58 : 70, fontWeight: 700, lineHeight: 1.05, maxWidth: 1050 }}>{name}</div>
          {f && (
            <div style={{ display: 'flex', fontSize: 30, color: '#a3afc4' }}>
              {[f.industrial_zone, f.state].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 56 }}>
          {facts.map(([v, l]) => (
            <div key={l} style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, color: '#fbbf24' }}>{v}</div>
              <div style={{ display: 'flex', fontSize: 22, color: '#a3afc4' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
