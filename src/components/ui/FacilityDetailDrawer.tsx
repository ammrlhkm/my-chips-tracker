// src/components/ui/FacilityDetailDrawer.tsx
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Building2, Calendar, Check, Cpu, ExternalLink, Globe, Link2, MapPin, Navigation, Newspaper, Users, X } from 'lucide-react';
import { nearbyFacilities } from '@/lib/geo';
import { OWNERSHIP_LABELS, SEGMENTS } from '@/lib/segments';
import type { NSSHeadlineTarget, SemiconductorFacility } from '@/lib/types';

interface FacilityDetailDrawerProps {
  facility: SemiconductorFacility;
  nssTargets: NSSHeadlineTarget[] | null;
  allFacilities: SemiconductorFacility[];
  onSelectFacility: (slug: string) => void;
  onClose: () => void;
}

export default function FacilityDetailDrawer({ facility, nssTargets, allFacilities, onSelectFacility, onClose }: FacilityDetailDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const segment = SEGMENTS[facility.segment];

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const relatedNews = useMemo(
    () =>
      (nssTargets ?? []).flatMap((t) =>
        t.updates.filter((u) => u.facility_slug === facility.slug).map((u) => ({ ...u, target: t.title })),
      ),
    [nssTargets, facility.slug],
  );

  const nearby = useMemo(() => nearbyFacilities(allFacilities, facility, 10, 6), [allFacilities, facility]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const place = [facility.industrial_zone, facility.state].filter(Boolean).join(', ');

  return (
    <>
      <div className="animate-fade-in fixed inset-0 z-40 bg-slate-900/25" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="facility-title"
        className="animate-slide-in-right fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col overflow-y-auto border-l border-slate-200 bg-white shadow-2xl"
      >
        <div className="h-1 shrink-0" style={{ background: segment.color }} />
        <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <span
                className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                style={{ color: segment.color, borderColor: `${segment.color}55`, background: `${segment.color}12` }}
              >
                {segment.label}
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {OWNERSHIP_LABELS[facility.ownership_type]}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={copyLink} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Copy link to this facility" title="Copy link">
                {copied ? <Check size={18} className="text-emerald-600" /> : <Link2 size={18} />}
              </button>
              <button ref={closeRef} type="button" onClick={onClose} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close details">
                <X size={20} />
              </button>
            </div>
          </div>

          <div>
            <h2 id="facility-title" className="text-xl font-bold leading-snug tracking-tight">
              {facility.name}
            </h2>
            {facility.parent_company && facility.parent_company !== facility.name && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 size={14} /> {facility.parent_company}
              </p>
            )}
          </div>

          {facility.is_nss_champion && (
            <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <Award size={18} className="mt-0.5 shrink-0 text-emerald-700" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900">NSS champion</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-emerald-800">
                  Contributes to one or more National Semiconductor Strategy headline targets.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
            <a href={facility.google_maps_url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-amber-600" />
              <span>
                <span className="flex items-center gap-1 font-semibold text-slate-900 group-hover:text-amber-700 group-hover:underline">
                  {place} <ExternalLink size={11} className="text-slate-400" />
                </span>
                {facility.address && <span className="mt-0.5 block leading-relaxed text-slate-600">{facility.address}</span>}
              </span>
            </a>
            {(facility.estimated_workforce || facility.year_established) && (
              <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-2 text-slate-600">
                {facility.estimated_workforce && (
                  <span className="flex items-center gap-1.5">
                    <Users size={14} className="text-slate-400" /> ~{facility.estimated_workforce.toLocaleString('en-MY')} employees
                  </span>
                )}
                {facility.year_established && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-slate-400" /> Est. {facility.year_established}
                  </span>
                )}
              </div>
            )}
          </div>

          {facility.description && (
            <section className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Overview</h3>
              <p className="text-sm leading-relaxed text-slate-700">{facility.description}</p>
            </section>
          )}

          {facility.capabilities.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Cpu size={14} className="text-amber-600" /> Capabilities
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {facility.capabilities.map((cap) => (
                  <li key={cap} className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800">
                    {cap}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {relatedNews.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Newspaper size={14} className="text-amber-600" /> NSS news ({relatedNews.length})
              </h3>
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {relatedNews.map((n) => (
                  <li key={n.id} className="space-y-1 p-3 text-xs">
                    <div className="font-semibold text-amber-700">{n.date}</div>
                    <a href={n.source_url} target="_blank" rel="noopener noreferrer" className="block font-semibold leading-snug text-slate-900 hover:underline">
                      {n.title}
                    </a>
                    <div className="text-slate-500">{n.source_name}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {nearby.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Navigation size={14} className="text-amber-600" /> Nearby (within 10 km)
              </h3>
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {nearby.map(({ facility: n, km }) => (
                  <li key={n.slug}>
                    <button type="button" onClick={() => onSelectFacility(n.slug)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: SEGMENTS[n.segment].color }} />
                      <span className="flex-1 truncate font-medium text-slate-800">{n.name}</span>
                      <span className="shrink-0 text-slate-500">{SEGMENTS[n.segment].label}</span>
                      <span className="w-12 shrink-0 text-right tabular-nums text-slate-500">{km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {facility.website_url && (
          <div className="sticky bottom-0 border-t border-slate-200 bg-white p-4">
            <a
              href={facility.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-md bg-amber-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-amber-700"
            >
              <Globe size={15} /> Company website <ExternalLink size={13} />
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
