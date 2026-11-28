// src/app/page.tsx
'use client';

import { useState, useEffect } from 'react';
import EditorialHeader from '@/components/ui/EditorialHeader';
import MapView from '@/components/map/MapView';
import LeftSidebar from '@/components/ui/LeftSidebar';
import FacilityDetailDrawer from '@/components/ui/FacilityDetailDrawer';
import NSSProgressBanner from '@/components/ui/NSSProgressBanner';
import { IndustrySegment, SemiconductorFacility } from '@/lib/types';

export default function Home() {
  const [facilities, setFacilities] = useState<SemiconductorFacility[]>([]);
  const [filteredFacilities, setFilteredFacilities] = useState<SemiconductorFacility[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<SemiconductorFacility | null>(null);
  const [flyToFacility, setFlyToFacility] = useState<SemiconductorFacility | null>(null);
  const [showFrameworkModal, setShowFrameworkModal] = useState(false);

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
                google_maps_url: props.google_maps_url ? String(props.google_maps_url) : (
                  coords[1] && coords[0]
                    ? `https://www.google.com/maps/search/?api=1&query=${coords[1]},${coords[0]}`
                    : undefined
                ),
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

  // CSV Exporter
  const handleExportCSV = () => {
    if (filteredFacilities.length === 0) return;

    const headers = [
      'ID',
      'Name',
      'Slug',
      'Parent Company',
      'Segment',
      'Ownership Type',
      'State',
      'Industrial Zone',
      'Address',
      'Latitude',
      'Longitude',
      'Year Established',
      'Estimated Workforce',
      'NSS Champion',
      'Capabilities',
      'Website URL'
    ];

    const rows = filteredFacilities.map((f) => [
      `"${f.id || ''}"`,
      `"${(f.name || '').replace(/"/g, '""')}"`,
      `"${f.slug || ''}"`,
      `"${(f.parent_company || '').replace(/"/g, '""')}"`,
      `"${f.segment || ''}"`,
      `"${f.ownership_type || ''}"`,
      `"${f.state || ''}"`,
      `"${(f.industrial_zone || '').replace(/"/g, '""')}"`,
      `"${(f.address || '').replace(/"/g, '""')}"`,
      f.latitude || '',
      f.longitude || '',
      f.year_established || '',
      f.estimated_workforce || '',
      f.is_nss_champion ? 'TRUE' : 'FALSE',
      `"${(Array.isArray(f.capabilities) ? f.capabilities.join('; ') : '').replace(/"/g, '""')}"`,
      `"${f.website_url || ''}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `malaysia_semiconductor_facilities_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* 1. Flat Editorial Header Bar with Page Title and Inline Metrics Divider Row */}
      <EditorialHeader
        facilities={filteredFacilities}
        onOpenFrameworkModal={() => setShowFrameworkModal(true)}
        onExportCSV={handleExportCSV}
      />

      {/* Main Map Workspace: Collapsible Left Sidebar + Interactive Map Canvas */}
      <main className="flex flex-1 p-3 sm:p-4 gap-3 sm:gap-4 overflow-hidden relative">
        {/* Collapsible Left Directory Sidebar */}
        <LeftSidebar
          facilities={facilities}
          selectedFacility={selectedFacility}
          onFacilitySelect={(facility) => setSelectedFacility(facility)}
          onFilteredFacilitiesChange={(filtered) => setFilteredFacilities(filtered)}
          onFlyToFacility={(facility) => setFlyToFacility(facility)}
        />

        {/* Map View Canvas Container */}
        <section className="flex-1 relative h-full rounded-md overflow-hidden bg-white border border-slate-200 shadow-2xs">
          <MapView
            filteredFacilities={filteredFacilities}
            selectedFacility={selectedFacility}
            onFacilitySelect={(facility) => setSelectedFacility(facility)}
            flyToFacility={flyToFacility}
          />
        </section>
      </main>

      {/* NSS Framework & Policy Targets Modal Dialog */}
      {showFrameworkModal && (
        <NSSProgressBanner
          isOpen={showFrameworkModal}
          onClose={() => setShowFrameworkModal(false)}
        />
      )}

      {/* Facility Detail Slide-Over Drawer */}
      <FacilityDetailDrawer
        facility={selectedFacility}
        onClose={() => setSelectedFacility(null)}
      />
    </div>
  );
}
