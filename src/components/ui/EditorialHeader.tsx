// src/components/ui/EditorialHeader.tsx
'use client';

import MalaysiaFlag from '@/components/ui/MalaysiaFlag';
import { Award, Download } from 'lucide-react';
import { SemiconductorFacility } from '@/lib/types';

interface EditorialHeaderProps {
  facilities: SemiconductorFacility[];
  onOpenFrameworkModal: () => void;
  onExportCSV: () => void;
}

export default function EditorialHeader({
  facilities,
  onOpenFrameworkModal,
  onExportCSV,
}: EditorialHeaderProps) {
  return (
    <header className="w-full bg-white border-b border-slate-200 px-4 sm:px-8 py-4 shadow-2xs text-slate-900 shrink-0 font-sans">
      <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3 tracking-tight">
            <MalaysiaFlag className="w-6 h-4 rounded-2xs border border-slate-200 shadow-2xs shrink-0" />
            <span>Malaysia Semiconductor Ecosystem Map</span>
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed font-normal">
            Official institutional directory mapping Malaysia&apos;s semiconductor value chain, front-end wafer fabs, advanced OSAT packaging facilities, and IC design hubs aligned with the National Semiconductor Strategy (NSS).
          </p>
        </div>

        {/* Action Group Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenFrameworkModal}
            className="h-10 px-4 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-medium text-xs sm:text-sm rounded-md transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <Award size={16} />
            <span>NSS Framework &amp; Targets</span>
          </button>

          <button
            onClick={onExportCSV}
            disabled={facilities.length === 0}
            className="h-10 px-4 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-medium text-xs sm:text-sm rounded-md border border-slate-300 transition-colors flex items-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50"
          >
            <Download size={15} className="text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </header>
  );
}
