// src/app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import MapView from '@/components/map/MapView';
import LeftSidebar from '@/components/ui/LeftSidebar';
import FacilityDetailDrawer from '@/components/ui/FacilityDetailDrawer';
import StatsBar from '@/components/ui/StatsBar';
import NSSProgressBanner from '@/components/ui/NSSProgressBanner';
import MalaysiaFlag from '@/components/ui/MalaysiaFlag';
import { IndustrySegment, SemiconductorFacility } from '@/lib/types';

export default function Home() {
  const [facilities, setFacilities] = useState<SemiconductorFacility[]>([]);
  const [filteredFacilities, setFilteredFacilities] = useState<SemiconductorFacility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<SemiconductorFacility | null>(null);
  const [flyToFacility, setFlyToFacility] = useState<SemiconductorFacility | null>(null);

  // Fetch facilities dataset from API endpoint (/api/facilities)
  useEffect(() => {
    fetch('/api/facilities')
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.features)) {
          const parsed = data.features.map(
            (f: { properties: Record<string, unknown>; geometry?: { coordinates?: number[] } }) => {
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
            }
          );
          setFacilities(parsed);
          setFilteredFacilities(parsed);
        }
      })
      .catch((err) => console.error('Failed to fetch facilities:', err));
  }, []);

  return (
    <main className="flex flex-col h-screen bg-slate-950 text-slate-100 p-3 sm:p-4 gap-3 sm:gap-4 overflow-hidden">
      {/* Platform Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 p-3.5 bg-slate-900/90 border border-slate-800 rounded-xl shadow-lg shrink-0 backdrop-blur-md">
        <div>
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            <MalaysiaFlag className="w-7 h-4.5 rounded-xs" />
            <span>Malaysian Semiconductor Ecosystem Tracker</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Spatial intelligence platform mapping Malaysia&apos;s semiconductor value chain aligned with National Semiconductor Strategy (NSS) targets.
          </p>
        </div>
      </header>

      {/* Top Progress & Policy Gauge Banner */}
      <NSSProgressBanner />

      {/* Real-time Aggregate KPI & Export StatsBar */}
      <StatsBar facilities={filteredFacilities} />

      {/* Workspace: Collapsible Left Sidebar + Interactive Map Canvas */}
      <div className="flex flex-1 gap-3 sm:gap-4 overflow-hidden relative">
        {/* Collapsible Left Sidebar with Search, Granular Multi-Filters, and Company List */}
        <LeftSidebar
          facilities={facilities}
          selectedFacility={selectedFacility}
          onFacilitySelect={(facility) => setSelectedFacility(facility)}
          onFilteredFacilitiesChange={(filtered) => setFilteredFacilities(filtered)}
          onFlyToFacility={(facility) => setFlyToFacility(facility)}
        />

        {/* Map View Workspace */}
        <section className="flex-1 relative h-full rounded-xl overflow-hidden">
          <MapView
            filteredFacilities={filteredFacilities}
            selectedFacility={selectedFacility}
            onFacilitySelect={(facility) => setSelectedFacility(facility)}
            flyToFacility={flyToFacility}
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
