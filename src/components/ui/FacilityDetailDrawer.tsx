// src/components/ui/FacilityDetailDrawer.tsx
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Building2, Calendar, Check, Cpu, ExternalLink, Globe, Link2, MapPin, Navigation, Newspaper, Users, X } from 'lucide-react';
import { nearbyFacilities } from '@/lib/geo';
import { suggestCompanyUrl } from '@/lib/site';
import FacilityJobs from './FacilityJobs';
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
      <div className="animate-fade-in fixed inset-0 z-40 bg-black/55 lg:hidden" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="facility-title"
        className="glass glass-strong animate-slide-in-right fixed inset-2 z-50 isolate flex flex-col overflow-y-auto rounded-2xl sm:left-auto sm:w-[28rem] lg:top-[8.5rem] lg:right-3 lg:bottom-12"
      >
        {/* Soft segment-coloured glow behind the header; fades out vertically so it has no edge. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56"
          style={{
            background: `radial-gradient(90% 100% at 0% 0%, ${segment.color}40, transparent 70%)`,
            maskImage: 'linear-gradient(to bottom, black 30%, transparent)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 30%, transparent)',
          }}
        />
        <div className="relative flex flex-1 flex-col gap-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <span
                className="rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                style={{ color: segment.color, borderColor: `${segment.color}55`, background: `${segment.color}12` }}
              >
                {segment.label}
              </span>
              <span className="rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-xs font-medium text-muted">
                {OWNERSHIP_LABELS[facility.ownership_type]}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={copyLink} className="rounded-md p-1.5 text-subtle hover:bg-panel-2 hover:text-fg" aria-label="Copy link to this facility" title="Copy link">
                {copied ? <Check size={18} className="text-good" /> : <Link2 size={18} />}
              </button>
              <button ref={closeRef} type="button" onClick={onClose} className="rounded-md p-1.5 text-subtle hover:bg-panel-2 hover:text-fg" aria-label="Close details">
                <X size={20} />
              </button>
            </div>
          </div>

          <div>
            <h2 id="facility-title" className="text-xl font-bold leading-snug tracking-tight">
              {facility.name}
            </h2>
            {facility.parent_company && facility.parent_company !== facility.name && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-subtle">
                <Building2 size={14} /> {facility.parent_company}
              </p>
            )}
          </div>

          {facility.is_nss_champion && (
            <div className="flex items-start gap-3 rounded-lg border border-good/30 bg-good/10 p-3">
              <Award size={18} className="mt-0.5 shrink-0 text-good" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-good">NSS champion</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-good">
                  Contributes to one or more National Semiconductor Strategy headline targets.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3 rounded-lg border border-line bg-panel-2 p-4 text-xs">
            <a href={facility.google_maps_url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-accent" />
              <span>
                <span className="flex items-center gap-1 font-semibold text-fg group-hover:text-accent group-hover:underline">
                  {place} <ExternalLink size={11} className="text-subtle" />
                </span>
                {facility.address && <span className="mt-0.5 block leading-relaxed text-muted">{facility.address}</span>}
              </span>
            </a>
            {(facility.estimated_workforce || facility.year_established) && (
              <div className="flex flex-wrap items-center gap-4 border-t border-line pt-2 text-muted">
                {facility.estimated_workforce && (
                  <span className="flex items-center gap-1.5">
                    <Users size={14} className="text-subtle" /> ~{facility.estimated_workforce.toLocaleString('en-MY')} employees
                  </span>
                )}
                {facility.year_established && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-subtle" /> Est. {facility.year_established}
                  </span>
                )}
              </div>
            )}
          </div>

          {facility.description && (
            <section className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">Overview</h3>
              <p className="text-sm leading-relaxed text-muted">{facility.description}</p>
            </section>
          )}

          {facility.capabilities.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
                <Cpu size={14} className="text-accent" /> Capabilities
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {facility.capabilities.map((cap) => (
                  <li key={cap} className="rounded-md border border-line bg-panel-2 px-2 py-0.5 font-mono text-xs text-fg">
                    {cap}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {relatedNews.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
                <Newspaper size={14} className="text-accent" /> NSS news ({relatedNews.length})
              </h3>
              <ul className="divide-y divide-line rounded-lg border border-line">
                {relatedNews.map((n) => (
                  <li key={n.id} className="space-y-1 p-3 text-xs">
                    <div className="font-semibold text-accent">{n.date}</div>
                    <a href={n.source_url} target="_blank" rel="noopener noreferrer" className="block font-semibold leading-snug text-fg hover:underline">
                      {n.title}
                    </a>
                    <div className="text-subtle">{n.source_name}</div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <FacilityJobs facility={facility} />
          {nearby.length > 0 && (
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-subtle">
                <Navigation size={14} className="text-accent" /> Nearby (within 10 km)
              </h3>
              <ul className="divide-y divide-line rounded-lg border border-line">
                {nearby.map(({ facility: n, km }) => (
                  <li key={n.slug}>
                    <button type="button" onClick={() => onSelectFacility(n.slug)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-panel-2">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: SEGMENTS[n.segment].color }} />
                      <span className="line-clamp-2 flex-1 font-medium text-fg sm:truncate">{n.name}</span>
                      <span className="shrink-0 text-subtle">
                        <span className="sm:hidden">{SEGMENTS[n.segment].short}</span>
                        <span className="hidden sm:inline">{SEGMENTS[n.segment].label}</span>
                      </span>
                      <span className="w-12 shrink-0 text-right tabular-nums text-subtle">{km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <a
            href={suggestCompanyUrl(facility)}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start text-[11px] text-subtle underline-offset-2 hover:text-accent hover:underline"
          >
            Something wrong or missing here? Suggest a correction
          </a>
        </div>

        {facility.website_url && (
          <div className="sticky bottom-0 border-t border-line bg-glass p-4 backdrop-blur-md">
            <a
              href={facility.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-2.5 text-xs font-semibold text-accent-fg hover:brightness-110"
            >
              <Globe size={15} /> Company website <ExternalLink size={13} />
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
