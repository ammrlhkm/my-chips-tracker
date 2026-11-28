// src/components/map/MapLegend.tsx
'use client';

import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { countBy } from '@/lib/filters';
import { SEGMENTS } from '@/lib/segments';
import { INDUSTRY_SEGMENTS, type IndustrySegment, type SemiconductorFacility } from '@/lib/types';

interface MapLegendProps {
  /** Facilities after every filter except the segment filter. */
  facilities: SemiconductorFacility[];
  active: IndustrySegment[];
  onToggle: (segment: IndustrySegment) => void;
}

export default function MapLegend({ facilities, active, onToggle }: MapLegendProps) {
  const [open, setOpen] = useState(true);
  const counts = useMemo(() => countBy(facilities, (f) => f.segment), [facilities]);

  return (
    <div className="absolute bottom-8 left-2.5 z-10 w-52 rounded-md border border-slate-200 bg-white/95 text-xs shadow-sm backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-2 font-semibold text-slate-700"
        aria-expanded={open}
      >
        <span>Value chain segment</span>
        <ChevronDown size={14} className={cn('transition-transform', !open && '-rotate-90')} />
      </button>
      {open && (
        <ul className="border-t border-slate-100 p-1.5">
          {INDUSTRY_SEGMENTS.map((s) => {
            const on = active.length === 0 || active.includes(s);
            return (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => onToggle(s)}
                  aria-pressed={active.includes(s)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded px-1.5 py-1 text-left hover:bg-slate-100',
                    !on && 'opacity-40',
                  )}
                  title={active.includes(s) ? 'Remove from filter' : 'Show only selected segments'}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white" style={{ background: SEGMENTS[s].color }} />
                  <span className="flex-1 truncate text-slate-700">{SEGMENTS[s].label}</span>
                  <span className="tabular-nums text-slate-400">{counts.get(s) ?? 0}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
