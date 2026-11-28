// src/components/ui/NSSFrameworkModal.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { Award, Calendar, ExternalLink, MapPin, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { NSSHeadlineTarget, SemiconductorFacility } from '@/lib/types';

interface NSSFrameworkModalProps {
  targets: NSSHeadlineTarget[] | null;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
  onSelectFacility: (slug: string) => void;
  knownSlugs: Map<string, SemiconductorFacility>;
}

const PHASES = [
  { n: 1, name: 'Building foundations', text: 'Modernise OSAT, advanced packaging and trailing-edge / power fabs.' },
  { n: 2, name: 'Moving to the frontier', text: 'Cutting-edge logic and memory; integrate local fabless with global fabs.' },
  { n: 3, name: 'Innovating at the frontier', text: 'World-class Malaysian design, equipment and R&D.' },
];

export default function NSSFrameworkModal({ targets, error, onRetry, onClose, onSelectFacility, knownSlugs }: NSSFrameworkModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const selected = targets?.find((t) => t.id === selectedId) ?? targets?.[0];

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-2 sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="nss-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl"
      >
        <header className="shrink-0 space-y-3 border-b border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="nss-title" className="flex items-center gap-2 text-base font-semibold tracking-tight sm:text-lg">
              <Award className="text-amber-600" size={20} /> National Semiconductor Strategy: headline targets
            </h2>
            <button ref={closeRef} type="button" onClick={onClose} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
              <X size={18} />
            </button>
          </div>
          <ol className="hidden grid-cols-3 gap-3 md:grid">
            {PHASES.map((p) => (
              <li key={p.n} className="rounded-md bg-slate-100 p-3 text-xs">
                <div className="font-semibold">
                  <span className="mr-2 font-mono text-[10px] font-bold uppercase text-amber-700">Phase {p.n}</span>
                  {p.name}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600">{p.text}</p>
              </li>
            ))}
          </ol>
        </header>

        {error ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-sm">
            <p className="text-rose-700">Could not load NSS targets: {error}</p>
            <button type="button" onClick={onRetry} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50">
              Retry
            </button>
          </div>
        ) : !targets ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-500">Loading targets…</div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden md:flex-row">
            <nav className="flex shrink-0 overflow-x-auto border-b border-slate-200 md:w-80 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r" aria-label="Headline targets">
              {targets.map((t) => {
                const active = t.id === selected?.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    aria-current={active || undefined}
                    className={cn(
                      'flex min-w-56 flex-col gap-1.5 border-l-4 p-3 text-left text-xs md:min-w-0 md:border-b md:border-b-slate-100',
                      active ? 'border-l-amber-600 bg-amber-50/60' : 'border-l-transparent hover:bg-slate-50',
                    )}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">Target {t.target_number}</span>
                      <span className="font-mono text-slate-600">{t.progress_percent}%</span>
                    </span>
                    <span className="font-semibold leading-snug text-slate-900">{t.title.replace(/^Target \d+:\s*/, '')}</span>
                    <span className="h-1 w-full overflow-hidden rounded-full bg-slate-200">
                      <span className="block h-full bg-amber-600" style={{ width: `${Math.min(100, Math.max(0, t.progress_percent))}%` }} />
                    </span>
                  </button>
                );
              })}
            </nav>

            {selected && (
              <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
                <div className="space-y-3 border-b border-slate-200 pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-wider text-amber-700">Target {selected.target_number}</span>
                    <span className="text-slate-500">{selected.phase_name}</span>
                  </div>
                  <h3 className="text-xl font-semibold leading-snug tracking-tight">{selected.title.replace(/^Target \d+:\s*/, '')}</h3>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700">
                      <span>{selected.current_achievement}</span>
                      <span className="font-mono text-amber-700">Goal: {selected.metric_goal}</span>
                    </div>
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-valuenow={selected.progress_percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="h-full rounded-full bg-amber-600 transition-all" style={{ width: `${selected.progress_percent}%` }} />
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{selected.description}</p>
                  <p className="text-xs text-slate-500">
                    <strong className="font-semibold text-slate-700">Lead agencies:</strong> {selected.lead_agency}
                  </p>
                </div>

                <section className="space-y-3">
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Calendar size={14} className="text-amber-600" /> Press releases and milestones ({selected.updates.length})
                  </h4>
                  <ul className="divide-y divide-slate-200 border-t border-slate-200">
                    {selected.updates.map((u) => (
                      <li key={u.id} className="space-y-1.5 py-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-amber-700">{u.date}</span>
                          {u.facility_slug && knownSlugs.has(u.facility_slug) ? (
                            <button type="button" onClick={() => onSelectFacility(u.facility_slug!)} className="flex items-center gap-1 text-slate-600 hover:text-amber-700 hover:underline">
                              <MapPin size={12} /> {u.entity_linked ?? knownSlugs.get(u.facility_slug)?.name}
                            </button>
                          ) : (
                            u.entity_linked && <span className="text-slate-500">{u.entity_linked}</span>
                          )}
                        </div>
                        <h5 className="text-sm font-semibold leading-snug">{u.title}</h5>
                        <p className="text-xs leading-relaxed text-slate-600">{u.summary}</p>
                        <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                          <span>{u.source_name}</span>
                          {u.source_url && (
                            <a href={u.source_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 font-medium text-amber-700 hover:underline">
                              Source <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
