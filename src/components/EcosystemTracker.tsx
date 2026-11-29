// src/components/EcosystemTracker.tsx
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import AppHeader from '@/components/ui/AppHeader';
import FilterSidebar from '@/components/ui/FilterSidebar';
import FacilityDetailDrawer from '@/components/ui/FacilityDetailDrawer';
import NSSFrameworkModal from '@/components/ui/NSSFrameworkModal';
import InsightsModal from '@/components/ui/InsightsModal';
import NewsFeed from '@/components/ui/NewsFeed';
import JobsFeed from '@/components/ui/JobsFeed';
import MapLegend from '@/components/map/MapLegend';
import WelcomeCard from '@/components/ui/WelcomeCard';
import { useTheme } from '@/lib/theme';
import { facilityPath } from '@/lib/site';
import { downloadCsv } from '@/lib/csv';
import { applyFilters, EMPTY_FILTERS, isFiltered, summarize, toggle, type FacilityFilters } from '@/lib/filters';
import type { IndustrySegment, NSSHeadlineTarget, SemiconductorFacility } from '@/lib/types';

// Mapbox touches `window` at import time — load it client-side only.
const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => null,
});

type Padding = { top: number; bottom: number; left: number; right: number };

/** Map area covered by the floating panels, so fits and fly-tos land in view. */
function usePanelPadding(drawerOpen: boolean): Padding {
  const [pad, setPad] = useState<Padding>({ top: 130, bottom: 80, left: 420, right: 60 });
  useEffect(() => {
    const compute = () => {
      const wide = window.innerWidth >= 1024;
      setPad({
        top: wide ? 130 : 140,
        bottom: 80,
        left: wide ? 420 : 24,
        right: wide && drawerOpen ? 480 : wide ? 60 : 24,
      });
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, [drawerOpen]);
  return pad;
}

interface EcosystemTrackerProps {
  initialFacilities: SemiconductorFacility[];
  loadError: string | null;
  lastUpdated: string | null;
  /** Facility to open on first render (set by /facility/[slug]). */
  initialSlug?: string | null;
  /** NSS targets + news, built into the static page (no client fetch). */
  nssTargets: NSSHeadlineTarget[];
}

/** Legacy deep link: /?facility=<slug> (still honoured, rewritten to /facility/<slug>). */
const FACILITY_PARAM = 'facility';
/** Region mode: Malaysia only (default) or Malaysia + Singapore. `?sg=1` in the URL, remembered per browser. */
const REGION_PARAM = 'sg';
const REGION_KEY = 'region';

export default function EcosystemTracker({ initialFacilities, loadError, lastUpdated, initialSlug = null, nssTargets }: EcosystemTrackerProps) {
  // Opening a Singapore site's page switches the mode on.
  const [includeSG, setIncludeSG] = useState(() => initialFacilities.some((f) => f.slug === initialSlug && f.country === 'SG'));
  const facilities = useMemo(
    () => (includeSG ? initialFacilities : initialFacilities.filter((f) => f.country === 'MY')),
    [initialFacilities, includeSG],
  );
  const sgCount = useMemo(() => initialFacilities.filter((f) => f.country === 'SG').length, [initialFacilities]);
  const [filters, setFilters] = useState<FacilityFilters>(EMPTY_FILTERS);
  // Server-rendered with the facility open, so its drawer is in the static HTML.
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug);
  const [flyTo, setFlyTo] = useState<{ slug: string; nonce: number } | null>(null);
  const [frameworkOpen, setFrameworkOpen] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile overlay
  const searchRef = useRef<HTMLInputElement>(null);
  const [theme, toggleTheme] = useTheme();

  const bySlug = useMemo(() => new Map(facilities.map((f) => [f.slug, f])), [facilities]);
  const filtered = useMemo(() => applyFilters(facilities, filters), [facilities, filters]);
  const summary = useMemo(() => summarize(filtered), [filtered]);
  // Legend counts ignore the segment filter so hidden segments still show their size.
  const legendBase = useMemo(() => applyFilters(facilities, filters, 'segments'), [facilities, filters]);
  const selected = selectedSlug ? bySlug.get(selectedSlug) ?? null : null;
  const newsCountBySlug = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of nssTargets) for (const u of t.updates) if (u.facility_slug) m.set(u.facility_slug, (m.get(u.facility_slug) ?? 0) + 1);
    return m;
  }, [nssTargets]);

  const selectFacility = useCallback(
    (slug: string | null, opts: { fly?: boolean } = {}) => {
      setSelectedSlug(slug);
      if (slug && opts.fly) setFlyTo({ slug, nonce: Date.now() });
      // Each facility has its own static page; keep the address bar shareable.
      const url = new URL(window.location.href);
      url.searchParams.delete(FACILITY_PARAM);
      url.pathname = slug ? facilityPath(slug) : '/';
      window.history.replaceState(null, '', url);
    },
    [],
  );

  // Restore the region mode from the URL (?sg=1) or this browser's last choice.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(REGION_KEY);
    } catch {
      /* storage unavailable */
    }
    const fromUrl = new URLSearchParams(window.location.search).get(REGION_PARAM) === '1';
    const legacy = new URLSearchParams(window.location.search).get(FACILITY_PARAM);
    const legacyIsSG = initialFacilities.some((f) => f.slug === legacy && f.country === 'SG');
    // Syncing from external systems (URL, storage) after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromUrl || saved === 'my-sg' || legacyIsSG) setIncludeSG(true);
  }, [initialFacilities]);

  const toggleRegion = useCallback(() => {
    const next = !includeSG;
    setIncludeSG(next);
    try {
      localStorage.setItem(REGION_KEY, next ? 'my-sg' : 'my');
    } catch {
      /* storage unavailable */
    }
    const url = new URL(window.location.href);
    if (next) url.searchParams.set(REGION_PARAM, '1');
    else url.searchParams.delete(REGION_PARAM);
    window.history.replaceState(null, '', url);
    if (!next) {
      setFilters((f) => ({ ...f, states: f.states.filter((st) => st !== 'Singapore') }));
      if (selectedSlug && initialFacilities.find((f) => f.slug === selectedSlug)?.country === 'SG') selectFacility(null);
    }
  }, [includeSG, selectedSlug, initialFacilities, selectFacility]);

  // Deep link: /facility/<slug> (or legacy /?facility=<slug>) flies to that facility once on load.
  const deepLinked = useRef(false);
  useEffect(() => {
    if (deepLinked.current) return;
    const slug = initialSlug ?? new URLSearchParams(window.location.search).get(FACILITY_PARAM);
    if (!slug || !bySlug.has(slug)) return;
    deepLinked.current = true;
    // Syncing from an external system (the URL) after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    selectFacility(slug, { fly: true });
  }, [bySlug, selectFacility, initialSlug]);

  // Global keyboard shortcuts: "/" focuses search, Esc closes the top-most overlay.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        setSidebarOpen(true);
        searchRef.current?.focus();
      } else if (e.key === 'Escape') {
        if (insightsOpen) setInsightsOpen(false);
        else if (frameworkOpen) setFrameworkOpen(false);
        else if (selectedSlug) selectFacility(null);
        else if (sidebarOpen) setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [insightsOpen, frameworkOpen, selectedSlug, sidebarOpen, selectFacility]);

  const openFramework = () => setFrameworkOpen(true);

  const toggleSegment = (s: IndustrySegment) => setFilters((f) => ({ ...f, segments: toggle(f.segments, s) }));
  const padding = usePanelPadding(Boolean(selected));

  return (
    <div className="relative h-dvh overflow-hidden bg-app text-fg">
      {/* Full-bleed map underneath everything */}
      {loadError ? (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div role="alert" className="glass max-w-md rounded-2xl p-5 text-sm">
            <h2 className="mb-1 font-semibold text-rose-400">Facility data unavailable</h2>
            <p className="text-muted">{loadError}</p>
          </div>
        </div>
      ) : (
        <MapView
          facilities={filtered}
          selectedSlug={selectedSlug}
          flyTo={flyTo}
          onSelect={(slug) => selectFacility(slug)}
          theme={theme}
          padding={padding}
        />
      )}

      {/* Floating UI layer */}
      <div className="pointer-events-none absolute inset-0 flex flex-col gap-2 p-2 sm:p-3 lg:pb-11">
        <AppHeader
          summary={summary}
          totalFacilities={facilities.length}
          onOpenFramework={openFramework}
          onExportCsv={() => downloadCsv(filtered)}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onOpenInsights={() => setInsightsOpen(true)}
          lastUpdated={lastUpdated}
          theme={theme}
          onToggleTheme={toggleTheme}
          includeSG={includeSG}
          sgCount={sgCount}
          onToggleRegion={toggleRegion}
        />

        <div className="flex min-h-0 flex-1 items-start gap-3">
          <FilterSidebar
            facilities={facilities}
            filtered={filtered}
            filters={filters}
            onFiltersChange={setFilters}
            selectedSlug={selectedSlug}
            onSelect={(slug) => {
              selectFacility(slug, { fly: true });
              setSidebarOpen(false);
            }}
            searchRef={searchRef}
            mobileOpen={sidebarOpen}
            onMobileClose={() => setSidebarOpen(false)}
            newsCountBySlug={newsCountBySlug}
            news={
              <NewsFeed
                targets={nssTargets}
                knownSlugs={bySlug}
                onSelectFacility={(slug) => {
                  selectFacility(slug, { fly: true });
                  setSidebarOpen(false);
                }}
              />
            }
            jobs={
              <JobsFeed
                facilities={facilities}
                onSelectFacility={(slug) => {
                  selectFacility(slug, { fly: true });
                  setSidebarOpen(false);
                }}
              />
            }
          />
          <div className="ml-auto hidden sm:block">
            {!selected && <WelcomeCard facilityCount={facilities.length} stateCount={summary.states} onOpenInsights={() => setInsightsOpen(true)} />}
          </div>
        </div>
      </div>

      {/* Segment chip bar, centred over the visible map */}
      {!loadError && (
        <div className="pointer-events-none absolute inset-x-2 bottom-10 flex justify-center sm:bottom-3 lg:left-[25rem] lg:right-16 xl:left-[27rem]">
          <div className="pointer-events-auto max-w-full">
            <MapLegend
              facilities={legendBase}
              active={filters.segments}
              onToggle={toggleSegment}
              onClear={() => setFilters((f) => ({ ...f, segments: [] }))}
            />
          </div>
        </div>
      )}

      {frameworkOpen && (
        <NSSFrameworkModal
          targets={nssTargets}
          onClose={() => setFrameworkOpen(false)}
          onSelectFacility={(slug) => {
            if (!bySlug.has(slug)) return;
            setFrameworkOpen(false);
            selectFacility(slug, { fly: true });
          }}
          knownSlugs={bySlug}
        />
      )}

      {insightsOpen && <InsightsModal facilities={filtered} isFiltered={isFiltered(filters)} onClose={() => setInsightsOpen(false)} />}

      {selected && (
        <FacilityDetailDrawer
          key={selected.slug}
          facility={selected}
          nssTargets={nssTargets}
          allFacilities={facilities}
          onSelectFacility={(slug) => selectFacility(slug, { fly: true })}
          onClose={() => selectFacility(null)}
        />
      )}
    </div>
  );
}
