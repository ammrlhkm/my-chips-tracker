// src/app/opengraph-image.tsx
// Social preview card (LinkedIn, X, WhatsApp, Slack). 1200x630, rebuilt with the data.
import { ImageResponse } from 'next/og';
import { loadFacilities } from '@/lib/data';
import { summarize } from '@/lib/filters';
import { SEGMENTS } from '@/lib/segments';
import { INDUSTRY_SEGMENTS } from '@/lib/types';

export const alt = 'Malaysia Semiconductor Ecosystem Tracker: interactive map of the national chip value chain';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function OpengraphImage() {
  const result = await loadFacilities();
  const facilities = result.ok ? result.data : [];
  const s = summarize(facilities);
  const stats = [
    [String(s.total), 'facilities'],
    [String(s.states), 'states'],
    [String(s.nssChampions), 'NSS champions'],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'radial-gradient(circle at 85% 20%, #3b2a06 0%, #060a13 55%)',
          color: '#e9eef8',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, color: '#fbbf24', letterSpacing: 2 }}>
          <div style={{ display: 'flex', width: 14, height: 14, borderRadius: 999, background: '#34d399', boxShadow: '0 0 18px #34d399' }} />
          LIVE ECOSYSTEM MAP
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', fontSize: 68, fontWeight: 700, lineHeight: 1.05, maxWidth: 980 }}>
            Malaysia&apos;s semiconductor ecosystem, on one map
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: '#a3afc4' }}>
            Fabs, OSAT, IC design, equipment &amp; R&amp;D, tracked against the National Semiconductor Strategy
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 48 }}>
            {stats.map(([v, l]) => (
              <div key={l} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', fontSize: 56, fontWeight: 700, color: '#fbbf24' }}>{v}</div>
                <div style={{ display: 'flex', fontSize: 22, color: '#a3afc4' }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {INDUSTRY_SEGMENTS.map((seg) => (
              <div key={seg} style={{ display: 'flex', width: 22, height: 22, borderRadius: 999, background: SEGMENTS[seg].color, boxShadow: `0 0 16px ${SEGMENTS[seg].color}` }} />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
