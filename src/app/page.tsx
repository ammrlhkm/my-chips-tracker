// src/app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import MapView from '@/components/map/MapView';
import FacilityDetailDrawer from '@/components/ui/FacilityDetailDrawer';
import StatsBar from '@/components/ui/StatsBar';
import { IndustrySegment, SemiconductorFacility } from '@/lib/types';
import { Filter } from 'lucide-react';

const SEGMENT_CONFIG: { id: IndustrySegment; label: string; color: string }[] = [
  { id: 'IC_DESIGN', label: 'IC Design', color: 'bg-purple-600' },
  { id: 'WAFER_FAB', label: 'Wafer Fab', color: 'bg-blue-600' },
  { id: 'OSAT_ATP', label: 'OSAT / Packaging', color: 'bg-emerald-600' },
  { id: 'ATE_EQUIPMENT', label: 'ATE / Equipment', color: 'bg-amber-600' },
  { id: 'MATERIALS_CHEMICALS', label: 'Materials & Chemicals', color: 'bg-rose-600' },
  { id: 'R_AND_D_ACADEMIA', label: 'R&D / Academia', color: 'bg-indigo-600' },
];

export default function Home() {
  const [activeSegments, setActiveSegments] = useState<IndustrySegment[]>([
    'IC_DESIGN',
    'WAFER_FAB',
    'OSAT_ATP',
    'ATE_EQUIPMENT',
    'MATERIALS_CHEMICALS',
    'R_AND_D_ACADEMIA',
  ]);

  const [facilities, setFacilities] = useState<SemiconductorFacility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<SemiconductorFacility | null>(null);

  // Fetch facilities dataset for StatsBar calculations & CSV export
  useEffect(() => {
    fetch('/api/facilities')
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.features)) {
          const parsed = data.features.map((f: { properties: Record<string, unknown>; geometry?: { coordinates?: number[] } }) => {
            const props = f.properties || {};
            const coords = f.geometry?.coordinates || [];

            let capabilities: string[] = [];
            if (props.capabilities) {
              if (Array.isArray(props.capabilities)) {
                capabilities = props.capabilities as string[];
              } else if (typeof props.capabilities === 'string') {
                try {
                  capabilities = JSON.parse(props.capabilities);
                } catch {
                  capabilities = [props.capabilities as string];
                }
              }
            }

            return {
              id: String(props.id || ''),
              name: String(props.name || ''),
              slug: String(props.slug || ''),
              parent_company: props.parent_company ? String(props.parent_company) : undefined,
              ownership_type: (props.ownership_type || props.company_ownership || 'LOCAL_MNC') as SemiconductorFacility['ownership_type'],
              segment: (props.segment || props.industry_segment || 'OSAT_ATP') as IndustrySegment,
              address: String(props.address || ''),
              state: String(props.state || ''),
              industrial_zone: props.industrial_zone ? String(props.industrial_zone) : undefined,
              longitude: coords[0] ?? Number(props.longitude) ?? 0,
              latitude: coords[1] ?? Number(props.latitude) ?? 0,
              description: props.description ? String(props.description) : undefined,
              website_url: props.website_url ? String(props.website_url) : undefined,
              year_established: props.year_established ? Number(props.year_established) : undefined,
              estimated_workforce: props.estimated_workforce ? Number(props.estimated_workforce) : undefined,
              capabilities,
              is_nss_champion: Boolean(props.is_nss_champion),
            };
          });
          setFacilities(parsed);
        }
      })
      .catch((err) => console.error('Failed to fetch facilities:', err));
  }, []);

  const toggleSegment = (segment: IndustrySegment) => {
    setActiveSegments((prev) =>
      prev.includes(segment)
        ? prev.filter((s) => s !== segment)
        : [...prev, segment]
    );
  };

  const filteredFacilities = facilities.filter((f) =>
    activeSegments.includes(f.segment)
  );

  return (
    <main className="flex flex-col h-screen bg-slate-950 text-slate-100 p-4 gap-4 overflow-hidden">
      {/* Header Bar */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-800 rounded-xl shadow-lg shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            🇲🇾 Malaysian Semiconductor Ecosystem Tracker
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive spatial mapping of IC Design, Wafer Fabs, OSAT, and ATE Equipment aligned with National Semiconductor Strategy (NSS) targets.
          </p>
        </div>
      </header>

      {/* Real-time Aggregate StatsBar & Export Header */}
      <StatsBar
        facilities={filteredFacilities}
        activeSegments={activeSegments}
      />

      {/* Main Workspace */}
      <div className="flex flex-1 gap-4 overflow-hidden relative">
        {/* Left Control Panel */}
        <aside className="w-64 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-4 z-10 shrink-0 overflow-y-auto">
          <div className="flex items-center gap-2 font-semibold text-sm text-slate-200 border-b border-slate-800 pb-2">
            <Filter size={16} />
            <span>Value Chain Filters</span>
          </div>

          <div className="flex flex-col gap-2">
            {SEGMENT_CONFIG.map((item) => {
              const isActive = activeSegments.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleSegment(item.id)}
                  className={`flex items-center justify-between p-2 rounded-lg border text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-slate-800 border-slate-700 text-white shadow-sm'
                      : 'bg-slate-950/50 border-slate-900 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${item.color} ${!isActive && 'opacity-30'}`} />
                    <span>{item.label}</span>
                  </div>
                  <span className="text-[10px] font-mono">{isActive ? 'ON' : 'OFF'}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Map View Workspace */}
        <section className="flex-1 relative h-full rounded-xl overflow-hidden">
          <MapView
            activeSegments={activeSegments}
            onFacilitySelect={(facility) => setSelectedFacility(facility)}
          />
        </section>
      </div>

      {/* Facility Detail Slide-Over Drawer */}
      <FacilityDetailDrawer
        facility={selectedFacility}
        onClose={() => setSelectedFacility(null)}
      />
    </main>
  );
}
