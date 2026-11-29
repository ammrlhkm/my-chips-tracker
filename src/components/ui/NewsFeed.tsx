// src/components/ui/NewsFeed.tsx
'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, MapPin, Newspaper } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { NSSHeadlineTarget, NSSTargetCategory, SemiconductorFacility } from '@/lib/types';

interface NewsFeedProps {
  targets: NSSHeadlineTarget[] | null;
  error: string | null;
  onRetry: () => void;
  knownSlugs: Map<string, SemiconductorFacility>;
  onSelectFacility: (slug: string) => void;
}

const TARGET_SHORT: Record<NSSTargetCategory, string> = {
  INVESTMENT_RM500B: 'Investment',
  LOCAL_CHAMPIONS_10: 'Local champions',
  GLOBAL_RD_HUB: 'R&D hub',
  TALENT_60K_ENGINEERS: 'Talent',
  FISCAL_INCENTIVE_RM25B: 'Incentives',
};

function dateValue(d: string): number {
  const t = Date.parse(d);
  return Number.isNaN(t) ? -Infinity : t;
}

export default function NewsFeed({ targets, error, onRetry, knownSlugs, onSelectFacility }: NewsFeedProps) {
  const [target, setTarget] = useState<NSSTargetCategory | 'ALL'>('ALL');

  const items = useMemo(() => {
    const all = (targets ?? []).flatMap((t) => t.updates.map((u) => ({ ...u, category: t.category })));
    return all
      .filter((u) => target === 'ALL' || u.category === target)
      .sort((a, b) => dateValue(b.date) - dateValue(a.date));
  }, [targets, target]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-xs text-rose-400">
        <p>Could not load news: {error}</p>
        <button type="button" onClick={onRetry} className="rounded border border-line px-2 py-1 text-muted hover:bg-panel-2">
          Retry
        </button>
      </div>
    );
  }
  if (!targets) return <div className="flex flex-1 items-center justify-center text-xs text-subtle">Loading news…</div>;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-line px-3 py-2" role="group" aria-label="Filter news by NSS target">
        {(['ALL', ...Object.keys(TARGET_SHORT)] as (NSSTargetCategory | 'ALL')[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTarget(t)}
            aria-pressed={target === t}
            className={cn(
              'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
              target === t ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:bg-panel-2',
            )}
          >
            {t === 'ALL' ? 'All' : TARGET_SHORT[t]}
          </button>
        ))}
      </div>
      <ul className="flex-1 divide-y divide-line overflow-y-auto">
        {items.length === 0 && (
          <li className="flex flex-col items-center gap-2 px-4 py-10 text-center text-xs text-subtle">
            <Newspaper size={18} /> No news for this target yet.
          </li>
        )}
        {items.map((u) => (
          <li key={u.id} className="space-y-1 px-3 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-accent">{u.date}</span>
              <span className="truncate text-subtle">{TARGET_SHORT[u.category]}</span>
            </div>
            <a href={u.source_url} target="_blank" rel="noopener noreferrer" className="group block font-semibold leading-snug text-fg hover:underline">
              {u.title} <ExternalLink size={11} className="inline text-subtle group-hover:text-accent" />
            </a>
            <div className="flex items-center justify-between gap-2 text-[11px] text-subtle">
              <span className="truncate">{u.source_name}</span>
              {u.facility_slug && knownSlugs.has(u.facility_slug) && (
                <button type="button" onClick={() => onSelectFacility(u.facility_slug!)} className="flex shrink-0 items-center gap-1 text-muted hover:text-accent hover:underline">
                  <MapPin size={11} /> {knownSlugs.get(u.facility_slug)!.name}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
