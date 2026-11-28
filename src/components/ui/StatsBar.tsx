// src/components/ui/StatsBar.tsx
'use client';

import { SemiconductorFacility, IndustrySegment } from '@/lib/types';
import { Download, Award, Building, Cpu } from 'lucide-react';

interface StatsBarProps {
  facilities: SemiconductorFacility[];
  activeSegments?: IndustrySegment[];
}

export default function StatsBar({ facilities }: StatsBarProps) {
  const totalCount = facilities.length;

  // NSS Champion Count
  const nssChampionCount = facilities.filter((f) => f.is_nss_champion).length;

  // Local vs Foreign Breakdown
  const localCount = facilities.filter(
    (f) => f.ownership_type === 'LOCAL_MNC' || f.ownership_type === 'LOCAL_SME_STARTUP'
  ).length;

  const localPercent = totalCount > 0 ? Math.round((localCount / totalCount) * 100) : 0;
  const foreignPercent = totalCount > 0 ? 100 - localPercent : 0;

  // Export dataset as CSV
  const handleExportCSV = () => {
    if (facilities.length === 0) return;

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

    const rows = facilities.map((f) => [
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
    link.setAttribute('download', `malaysian_semiconductor_facilities_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs text-slate-900 flex flex-wrap items-center justify-between gap-4 transition-all">
      {/* Aggregate Executive Indicator Boxes */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
        {/* Total Nodes */}
        <div className="flex items-center gap-2.5 bg-slate-50 px-3.5 py-2 rounded-md border border-slate-200">
          <div className="p-1.5 rounded-md bg-amber-100 text-amber-700 border border-amber-200">
            <Cpu size={16} />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Active Facilities
            </div>
            <div className="text-base font-extrabold text-slate-900 tracking-tight">
              {totalCount} <span className="text-[11px] font-normal text-slate-500">Nodes</span>
            </div>
          </div>
        </div>

        {/* NSS Champions */}
        <div className="flex items-center gap-2.5 bg-slate-50 px-3.5 py-2 rounded-md border border-slate-200">
          <div className="p-1.5 rounded-md bg-emerald-100 text-emerald-700 border border-emerald-200">
            <Award size={16} />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              NSS Champions
            </div>
            <div className="text-base font-extrabold text-emerald-700 tracking-tight">
              {nssChampionCount} <span className="text-[11px] font-normal text-slate-500">Entities</span>
            </div>
          </div>
        </div>

        {/* Ownership Mix (Local vs Foreign MNC) */}
        <div className="flex items-center gap-2.5 bg-slate-50 px-3.5 py-2 rounded-md border border-slate-200">
          <div className="p-1.5 rounded-md bg-blue-100 text-blue-700 border border-blue-200">
            <Building size={16} />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Ownership Mix
            </div>
            <div className="text-xs font-bold text-slate-900 flex items-center gap-2 mt-0.5">
              <span className="text-sky-700">{localPercent}% Local</span>
              <span className="text-slate-400">/</span>
              <span className="text-indigo-700">{foreignPercent}% Foreign</span>
            </div>
          </div>
        </div>
      </div>

      {/* Export CSV Action Button */}
      <button
        onClick={handleExportCSV}
        disabled={totalCount === 0}
        className="flex items-center gap-2 py-2 px-3.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 disabled:opacity-50 text-white font-medium text-xs rounded-md shadow-2xs transition-all focus:outline-hidden cursor-pointer"
        title="Download filtered dataset as CSV file"
      >
        <Download size={14} className="text-white" />
        <span>Export CSV</span>
      </button>
    </div>
  );
}
