// src/components/map/MapLegend.tsx
// Floating chip bar: legend + segment filter in one. Names are always visible,
// so identity never relies on colour alone (IC Design/Wafer Fab are CVD-close).
'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { countBy } from '@/lib/filters';
import { SEGMENTS } from '@/lib/segments';
import { INDUSTRY_SEGMENTS, type IndustrySegment, type SemiconductorFacility } from '@/lib/types';

interface MapLegendProps {
  /** Facilities after every filter except the segment filter. */
  facilities: SemiconductorFacility[];
  active: IndustrySegment[];
  onToggle: (segment: IndustrySegment) => void;
  onClear: () => void;
}

export default function MapLegend({ facilities, active, onToggle, onClear }: MapLegendProps) {
  const counts = useMemo(() => countBy(facilities, (f) => f.segment), [facilities]);

  return (
    <div className="glass flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1" role="group" aria-label="Filter by value-chain segment">
      <button
        type="button"
        onClick={onClear}
        aria-pressed={active.length === 0}
        className={cn(
          'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
          active.length === 0 ? 'bg-accent text-accent-fg' : 'text-muted hover:bg-panel-2 hover:text-fg',
        )}
      >
        All
      </button>
      {INDUSTRY_SEGMENTS.map((s) => {
        const on = active.includes(s);
        const dim = active.length > 0 && !on;
        return (
          <button
            key={s}
            type="button"
            onClick={() => onToggle(s)}
            aria-pressed={on}
            title={SEGMENTS[s].label}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium transition-all',
              on ? 'border-transparent bg-panel-2 text-fg' : 'border-transparent text-muted hover:bg-panel-2 hover:text-fg',
              dim && 'opacity-50',
            )}
            style={on ? { boxShadow: `inset 0 0 0 1.5px ${SEGMENTS[s].color}` } : undefined}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEGMENTS[s].color, boxShadow: `0 0 8px ${SEGMENTS[s].color}` }} />
            <span className="whitespace-nowrap">{SEGMENTS[s].short}</span>
            <span className="tabular-nums text-subtle">{counts.get(s) ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
