// src/components/ui/AppHeader.tsx
'use client';

import { Award, BarChart3, Download, ListFilter, RefreshCw } from 'lucide-react';
import MalaysiaFlag from '@/components/ui/MalaysiaFlag';
import type { EcosystemSummary } from '@/lib/filters';
import { timeAgo } from '@/lib/time';

interface AppHeaderProps {
  summary: EcosystemSummary;
  totalFacilities: number;
  onOpenFramework: () => void;
  onExportCsv: () => void;
  onToggleSidebar: () => void;
  onOpenInsights: () => void;
  /** ISO time of the last agent run, if known. */
  lastUpdated: string | null;
}

interface StatProps {
  label: string;
  value: string;
  hint?: string;
}

function Stat({ label, value, hint }: StatProps) {
  return (
    <div className="min-w-0 px-3 first:pl-0 sm:px-5">
      <dt className="truncate text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-0.5 flex items-baseline gap-1.5 font-semibold tabular-nums text-slate-900">
        <span className="text-lg leading-none sm:text-xl">{value}</span>
        {hint && <span className="truncate text-[11px] font-normal text-slate-500">{hint}</span>}
      </dd>
    </div>
  );
}

const compact = new Intl.NumberFormat('en-MY', { notation: 'compact', maximumFractionDigits: 1 });

export default function AppHeader({
  summary,
  totalFacilities,
  onOpenFramework,
  onExportCsv,
  onToggleSidebar,
  onOpenInsights,
  lastUpdated,
}: AppHeaderProps) {
  return (
    <header className="shrink-0 border-b border-slate-200 bg-white px-3 py-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="rounded-md border border-slate-300 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            aria-label="Open facility directory and filters"
          >
            <ListFilter size={18} />
          </button>
          <MalaysiaFlag className="h-4 w-7" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight sm:text-xl">
              Malaysia Semiconductor Ecosystem Tracker
            </h1>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              Independent map of the national chip value chain, tracked against the National Semiconductor Strategy (NSS)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenInsights}
            className="flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm"
          >
            <BarChart3 size={15} />
            <span className="hidden sm:inline">Insights</span>
          </button>
          <button
            type="button"
            onClick={onOpenFramework}
            className="flex h-9 items-center gap-2 rounded-md bg-amber-600 px-3 text-xs font-medium text-white shadow-xs hover:bg-amber-700 sm:text-sm"
          >
            <Award size={16} />
            <span>NSS targets</span>
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            disabled={summary.total === 0}
            className="flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:text-sm"
            title="Download the currently filtered facilities as CSV"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      <dl className="mt-3 flex divide-x divide-slate-200 overflow-x-auto">
        <Stat
          label="Facilities"
          value={String(summary.total)}
          hint={summary.total !== totalFacilities ? `of ${totalFacilities}` : undefined}
        />
        <Stat label="NSS champions" value={String(summary.nssChampions)} />
        <Stat label="Local ownership" value={`${summary.localShare}%`} />
        <Stat label="States" value={String(summary.states)} />
        {summary.workforce > 0 && <Stat label="Est. workforce" value={compact.format(summary.workforce)} />}
        {lastUpdated && (
          <div className="ml-auto hidden shrink-0 items-end pl-5 text-[11px] text-slate-500 md:flex" title={`Last agent run: ${new Date(lastUpdated).toLocaleString()}`}>
            <span className="flex items-center gap-1" suppressHydrationWarning>
              <RefreshCw size={11} /> News updated {timeAgo(lastUpdated)}
            </span>
          </div>
        )}
      </dl>
    </header>
  );
}
