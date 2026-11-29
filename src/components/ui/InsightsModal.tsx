// src/components/ui/InsightsModal.tsx
'use client';

import { useEffect, useMemo, useRef } from 'react';
import { BarChart3, X } from 'lucide-react';
import { countBy, summarize } from '@/lib/filters';
import { OWNERSHIP_LABELS, SEGMENTS } from '@/lib/segments';
import { COMPANY_OWNERSHIPS, INDUSTRY_SEGMENTS, type SemiconductorFacility } from '@/lib/types';

interface InsightsModalProps {
  facilities: SemiconductorFacility[];
  isFiltered: boolean;
  onClose: () => void;
}

interface BarRow {
  key: string;
  label: string;
  value: number;
  color: string;
}

/** Ranked horizontal bar list. Each bar carries a visible name and value, so it
 *  also serves as the table view and identity is never colour-alone. */
function BarList({ rows, max, unit }: { rows: BarRow[]; max: number; unit: string }) {
  return (
    <ul className="space-y-1.5">
      {rows.map((r) => (
        <li key={r.key} className="group grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-2 text-xs" title={`${r.label}: ${r.value} ${unit}`}>
          <span className="truncate text-slate-700">{r.label}</span>
          <span className="h-3.5 rounded-r bg-slate-100">
            <span
              className="block h-full rounded-r transition-[filter] group-hover:brightness-110"
              style={{ width: `${max ? Math.max(2, (r.value / max) * 100) : 0}%`, background: r.color }}
            />
          </span>
          <span className="text-right tabular-nums text-slate-600">{r.value}</span>
        </li>
      ))}
    </ul>
  );
}

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</div>
      {hint && <div className="text-[11px] text-slate-500">{hint}</div>}
    </div>
  );
}

const SINGLE_SERIES = '#334155'; // slate-700: one series, one neutral hue (no legend needed)

export default function InsightsModal({ facilities, isFiltered, onClose }: InsightsModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);

  const { summary, byState, bySegment, byOwnership } = useMemo(() => {
    const states = countBy(facilities, (f) => f.state);
    const segs = countBy(facilities, (f) => f.segment);
    const own = countBy(facilities, (f) => f.ownership_type);
    return {
      summary: summarize(facilities),
      byState: [...states.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => ({ key: k, label: k, value: v, color: SINGLE_SERIES })),
      bySegment: INDUSTRY_SEGMENTS.map((s) => ({ key: s, label: SEGMENTS[s].label, value: segs.get(s) ?? 0, color: SEGMENTS[s].color }))
        .filter((r) => r.value > 0)
        .sort((a, b) => b.value - a.value),
      byOwnership: COMPANY_OWNERSHIPS.map((o) => ({ label: OWNERSHIP_LABELS[o], value: own.get(o) ?? 0 })),
    };
  }, [facilities]);

  const pct = (n: number) => (summary.total ? `${Math.round((n / summary.total) * 100)}%` : '0%');

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-2 sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="insights-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 p-4">
          <h2 id="insights-title" className="flex items-center gap-2 text-base font-semibold sm:text-lg">
            <BarChart3 size={20} className="text-amber-600" /> Ecosystem insights
            {isFiltered && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">filtered view</span>}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
            <X size={18} />
          </button>
        </header>

        <div className="space-y-6 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Tile label="Facilities" value={String(summary.total)} hint={`${summary.states} states`} />
            <Tile label="NSS champions" value={String(summary.nssChampions)} hint={`${pct(summary.nssChampions)} of facilities`} />
            <Tile label="Local ownership" value={`${summary.localShare}%`} hint="Local MNC + SME" />
            <Tile
              label="Est. workforce"
              value={new Intl.NumberFormat('en-MY', { notation: 'compact', maximumFractionDigits: 1 }).format(summary.workforce)}
              hint="where reported"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <section>
              <h3 className="mb-3 text-sm font-semibold">Facilities by state</h3>
              <BarList rows={byState} max={byState[0]?.value ?? 0} unit="facilities" />
            </section>
            <section>
              <h3 className="mb-3 text-sm font-semibold">Facilities by value-chain segment</h3>
              <BarList rows={bySegment} max={bySegment[0]?.value ?? 0} unit="facilities" />
            </section>
          </div>

          <section>
            <h3 className="mb-3 text-sm font-semibold">Ownership</h3>
            <div className="grid grid-cols-3 gap-3">
              {byOwnership.map((o) => (
                <Tile key={o.label} label={o.label} value={String(o.value)} hint={pct(o.value)} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
