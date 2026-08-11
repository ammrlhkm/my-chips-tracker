// src/components/ui/StatsBar.tsx
'use client';

import { SemiconductorFacility, IndustrySegment } from '@/lib/types';
import { Download, Award, Globe2, Building, Cpu, Layers } from 'lucide-react';

interface StatsBarProps {
  facilities: SemiconductorFacility[];
  activeSegments?: IndustrySegment[];
}

export default function StatsBar({ facilities, activeSegments }: StatsBarProps) {
  const totalCount = facilities.length;

  // NSS Champion Count
  const nssChampionCount = facilities.filter((f) => f.is_nss_champion).length;

  // Local vs Foreign Breakdown
  const localCount = facilities.filter(
    (f) => f.ownership_type === 'LOCAL_MNC' || f.ownership_type === 'LOCAL_SME_STARTUP'
  ).length;
  const foreignCount = facilities.filter((f) => f.ownership_type === 'FOREIGN_MNC').length;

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
    <div className="w-full bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-xl p-3.5 shadow-xl text-slate-100 flex flex-wrap items-center justify-between gap-4 transition-all">
      {/* Aggregate Metric Cards */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
        {/* Total Nodes */}
        <div className="flex items-center gap-2.5 bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-800/80">
          <div className="p-1.5 rounded-md bg-purple-500/20 text-purple-400">
            <Cpu size={16} />
          </div>
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              Active Facilities
            </div>
            <div className="text-base font-bold text-white tracking-tight">
              {totalCount} <span className="text-[11px] font-normal text-slate-400">Nodes</span>
            </div>
          </div>
        </div>

        {/* NSS Champions */}
        <div className="flex items-center gap-2.5 bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-800/80">
          <div className="p-1.5 rounded-md bg-emerald-500/20 text-emerald-400">
            <Award size={16} />
          </div>
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              NSS Champions
            </div>
            <div className="text-base font-bold text-emerald-400 tracking-tight">
              {nssChampionCount} <span className="text-[11px] font-normal text-slate-400">Entities</span>
            </div>
          </div>
        </div>

        {/* Ownership Mix (Local vs Foreign MNC) */}
        <div className="flex items-center gap-2.5 bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-800/80">
          <div className="p-1.5 rounded-md bg-blue-500/20 text-blue-400">
            <Building size={16} />
          </div>
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
              Ownership Mix
            </div>
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-2 mt-0.5">
              <span className="text-sky-400">{localPercent}% Local</span>
              <span className="text-slate-600">/</span>
              <span className="text-indigo-400">{foreignPercent}% Foreign</span>
            </div>
          </div>
        </div>
      </div>

      {/* Export CSV Action Button */}
      <button
        onClick={handleExportCSV}
        disabled={totalCount === 0}
        className="flex items-center gap-2 py-2 px-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-800 disabled:opacity-50 text-slate-200 hover:text-white font-medium text-xs rounded-lg border border-slate-700 shadow-sm transition-all focus:outline-hidden"
        title="Download filtered dataset as CSV file"
      >
        <Download size={14} className="text-purple-400" />
        <span>Export CSV</span>
      </button>
    </div>
  );
}
