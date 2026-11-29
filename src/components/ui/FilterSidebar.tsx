// src/components/ui/FilterSidebar.tsx
'use client';

import { useMemo, useState, type ReactNode, type RefObject } from 'react';
import { Award, Briefcase, Building2, ChevronLeft, ChevronRight, Filter, Newspaper, Plus, Search, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { activeFilterCount, applyFilters, countBy, EMPTY_FILTERS, isFiltered, toggle, type FacilityFilters } from '@/lib/filters';
import { OWNERSHIP_LABELS, SEGMENTS } from '@/lib/segments';
import { suggestCompanyUrl } from '@/lib/site';
import { COMPANY_OWNERSHIPS, INDUSTRY_SEGMENTS, type SemiconductorFacility } from '@/lib/types';

interface FilterSidebarProps {
  facilities: SemiconductorFacility[];
  filtered: SemiconductorFacility[];
  filters: FacilityFilters;
  onFiltersChange: (next: FacilityFilters | ((prev: FacilityFilters) => FacilityFilters)) => void;
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  mobileOpen: boolean;
  onMobileClose: () => void;
  /** Rendered in the News tab. */
  news: ReactNode;
  /** Rendered in the Jobs tab. */
  jobs: ReactNode;
  newsCountBySlug: Map<string, number>;
}

type Tab = 'directory' | 'filters' | 'news' | 'jobs';

interface CheckRowProps {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
  swatch?: string;
}

function CheckRow({ label, count, checked, onChange, swatch }: CheckRowProps) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-xs hover:bg-panel-2', count === 0 && !checked && 'opacity-50')}>
      <input type="checkbox" checked={checked} onChange={onChange} className="h-3.5 w-3.5 accent-[var(--accent)]" />
      {swatch && <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: swatch }} />}
      <span className="flex-1 truncate text-muted">{label}</span>
      <span className="tabular-nums text-subtle">{count}</span>
    </label>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-0.5">
      <legend className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-subtle">{title}</legend>
      {children}
    </fieldset>
  );
}

export default function FilterSidebar({
  facilities,
  filtered,
  filters,
  onFiltersChange,
  selectedSlug,
  onSelect,
  searchRef,
  mobileOpen,
  onMobileClose,
  news,
  jobs,
  newsCountBySlug,
}: FilterSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState<Tab>('directory');
  const filterCount = activeFilterCount(filters);

  // Facet counts: each dimension is counted with the *other* filters applied.
  const segmentCounts = useMemo(() => countBy(applyFilters(facilities, filters, 'segments'), (f) => f.segment), [facilities, filters]);
  const stateCounts = useMemo(() => countBy(applyFilters(facilities, filters, 'states'), (f) => f.state), [facilities, filters]);
  const ownershipCounts = useMemo(() => countBy(applyFilters(facilities, filters, 'ownership'), (f) => f.ownership_type), [facilities, filters]);
  const nssCount = useMemo(() => applyFilters(facilities, filters, 'nssOnly').filter((f) => f.is_nss_champion).length, [facilities, filters]);
  const states = useMemo(() => [...new Set(facilities.map((f) => f.state))].sort(), [facilities]);

  const set = (patch: Partial<FacilityFilters>) => onFiltersChange((prev) => ({ ...prev, ...patch }));

  return (
    <>
      {mobileOpen && <div className="pointer-events-auto fixed inset-0 z-30 bg-black/55 lg:hidden" onClick={onMobileClose} aria-hidden="true" />}

      <aside
        className={cn(
          'glass glass-strong pointer-events-auto flex shrink-0 flex-col overflow-hidden rounded-2xl transition-[width] duration-200 lg:max-h-full lg:self-stretch',
          // Mobile: off-canvas drawer. Desktop: inline, collapsible.
          'fixed inset-y-2 left-2 z-40 w-[min(22rem,calc(100vw-1rem))] lg:static lg:z-auto lg:bottom-auto',
          mobileOpen ? 'flex' : 'hidden lg:flex',
          collapsed ? 'lg:w-12' : 'lg:w-80 xl:w-96',
        )}
        aria-label="Facility directory and filters"
      >
        {collapsed ? (
          <div className="hidden flex-col items-center gap-3 py-3 text-subtle lg:flex">
            <button type="button" onClick={() => setCollapsed(false)} className="rounded-md p-2 hover:bg-panel-2" title="Expand sidebar" aria-label="Expand sidebar">
              <ChevronRight size={16} />
            </button>
            <button type="button" onClick={() => { setCollapsed(false); setTab('directory'); }} className="rounded-md p-2 hover:bg-panel-2" title="Directory">
              <Building2 size={16} />
            </button>
            <button type="button" onClick={() => { setCollapsed(false); setTab('filters'); }} className="relative rounded-md p-2 hover:bg-panel-2" title="Filters">
              <Filter size={16} />
              {filterCount > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-accent" />}
            </button>
            <button type="button" onClick={() => { setCollapsed(false); setTab('news'); }} className="rounded-md p-2 hover:bg-panel-2" title="News">
              <Newspaper size={16} />
            </button>
            <button type="button" onClick={() => { setCollapsed(false); setTab('jobs'); }} className="rounded-md p-2 hover:bg-panel-2" title="Jobs">
              <Briefcase size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex shrink-0 flex-col gap-3 border-b border-line p-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Facility directory</h2>
                <div className="flex items-center gap-1">
                  <span className="text-xs tabular-nums text-subtle">
                    {filtered.length} / {facilities.length}
                  </span>
                  <button type="button" onClick={() => setCollapsed(true)} className="hidden rounded p-1 text-subtle hover:bg-panel-2 lg:block" aria-label="Collapse sidebar">
                    <ChevronLeft size={16} />
                  </button>
                  <button type="button" onClick={onMobileClose} className="rounded p-1 text-subtle hover:bg-panel-2 lg:hidden" aria-label="Close">
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search size={15} className="pointer-events-none absolute left-2.5 top-2.5 text-subtle" />
                <input
                  ref={searchRef}
                  type="search"
                  placeholder="Search name, zone, capability…  ( / )"
                  value={filters.query}
                  onChange={(e) => set({ query: e.target.value })}
                  className="w-full rounded-md border border-line py-2 pl-8 pr-8 text-sm placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                  aria-label="Search facilities"
                />
                {filters.query && (
                  <button type="button" onClick={() => set({ query: '' })} className="absolute right-2 top-2.5 text-subtle hover:text-fg" aria-label="Clear search">
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="flex overflow-x-auto border-b border-line" role="tablist">
                {(['directory', 'filters', 'news', 'jobs'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={cn(
                      '-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-2 pb-2 text-sm font-medium',
                      tab === t ? 'border-accent text-accent' : 'border-transparent text-subtle hover:text-fg',
                    )}
                  >
                    {t === 'directory' ? <Building2 size={14} /> : t === 'filters' ? <Filter size={14} /> : t === 'news' ? <Newspaper size={14} /> : <Briefcase size={14} />}
                    <span>{t === 'directory' ? `Facilities (${filtered.length})` : t === 'filters' ? 'Filters' : t === 'news' ? 'News' : 'Jobs'}</span>
                    {t === 'filters' && filterCount > 0 && (
                      <span className="rounded-full bg-accent px-1.5 text-[10px] font-semibold text-accent-fg">{filterCount}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {tab === 'news' ? (
              news
            ) : tab === 'jobs' ? (
              jobs
            ) : tab === 'directory' ? (
              <ul className="flex-1 divide-y divide-line overflow-y-auto">
                {filtered.length === 0 ? (
                  <li className="flex flex-col items-center gap-2 px-4 py-12 text-center text-xs text-subtle">
                    <Filter size={20} className="text-subtle" />
                    <p>No facilities match your search and filters.</p>
                    <button type="button" onClick={() => onFiltersChange(EMPTY_FILTERS)} className="font-medium text-accent underline">
                      Reset all
                    </button>
                  </li>
                ) : (
                  filtered.map((f) => {
                    const active = f.slug === selectedSlug;
                    return (
                      <li key={f.slug}>
                        <button
                          type="button"
                          onClick={() => onSelect(f.slug)}
                          aria-current={active || undefined}
                          className={cn(
                            'w-full border-l-2 px-3 py-2.5 text-left transition-colors',
                            active ? 'border-accent bg-accent/10' : 'border-transparent hover:bg-panel-2',
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold leading-snug text-fg">{f.name}</span>
                            <span className="flex shrink-0 items-center gap-1.5">
                              {(newsCountBySlug.get(f.slug) ?? 0) > 0 && (
                                <span className="flex items-center gap-0.5 text-[10px] text-subtle" title="Linked news items">
                                  <Newspaper size={11} /> {newsCountBySlug.get(f.slug)}
                                </span>
                              )}
                              {f.is_nss_champion && <Award size={13} className="mt-0.5 text-good" aria-label="NSS champion" />}
                            </span>
                          </div>
                          {f.parent_company && f.parent_company !== f.name && (
                            <div className="mt-0.5 truncate text-[11px] text-subtle">{f.parent_company}</div>
                          )}
                          <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-subtle">
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: SEGMENTS[f.segment].color }} />
                              <span className="truncate">{SEGMENTS[f.segment].label}</span>
                            </span>
                            <span className="shrink-0">{f.state}</span>
                          </div>
                        </button>
                      </li>
                    );
                  })
                )}
                <li className="px-3 py-3">
                  <a
                    href={suggestCompanyUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-md border border-dashed border-line px-3 py-2 text-[11px] font-medium text-muted hover:border-accent hover:text-accent"
                  >
                    <Plus size={13} /> Know a company that&rsquo;s missing? Suggest it
                  </a>
                </li>
              </ul>
            ) : (
              <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-3">
                {isFiltered(filters) && (
                  <div className="flex items-center justify-between rounded-md border border-accent/30 bg-accent/10 px-2.5 py-2 text-xs">
                    <span className="font-medium text-accent">
                      {filtered.length} of {facilities.length} shown
                    </span>
                    <button type="button" onClick={() => onFiltersChange(EMPTY_FILTERS)} className="font-semibold text-accent underline">
                      Reset all
                    </button>
                  </div>
                )}

                <FilterGroup title="Strategic status">
                  <CheckRow label="NSS champions only" count={nssCount} checked={filters.nssOnly} onChange={() => set({ nssOnly: !filters.nssOnly })} />
                </FilterGroup>

                <FilterGroup title="Value chain segment">
                  {INDUSTRY_SEGMENTS.map((s) => (
                    <CheckRow
                      key={s}
                      label={SEGMENTS[s].label}
                      swatch={SEGMENTS[s].color}
                      count={segmentCounts.get(s) ?? 0}
                      checked={filters.segments.includes(s)}
                      onChange={() => set({ segments: toggle(filters.segments, s) })}
                    />
                  ))}
                </FilterGroup>

                <FilterGroup title="Ownership">
                  {COMPANY_OWNERSHIPS.map((o) => (
                    <CheckRow
                      key={o}
                      label={OWNERSHIP_LABELS[o]}
                      count={ownershipCounts.get(o) ?? 0}
                      checked={filters.ownership.includes(o)}
                      onChange={() => set({ ownership: toggle(filters.ownership, o) })}
                    />
                  ))}
                </FilterGroup>

                <FilterGroup title="State">
                  {states.map((s) => (
                    <CheckRow
                      key={s}
                      label={s}
                      count={stateCounts.get(s) ?? 0}
                      checked={filters.states.includes(s)}
                      onChange={() => set({ states: toggle(filters.states, s) })}
                    />
                  ))}
                </FilterGroup>
                <p className="text-[11px] text-subtle">Leave a group unticked to include everything in it.</p>
              </div>
            )}
          </>
        )}
      </aside>
    </>
  );
}
