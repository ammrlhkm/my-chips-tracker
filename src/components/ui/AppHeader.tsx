// src/components/ui/AppHeader.tsx
'use client';

import { Award, BarChart3, Download, ListFilter, Moon, RefreshCw, Sun, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import MalaysiaFlag from '@/components/ui/MalaysiaFlag';
import type { EcosystemSummary } from '@/lib/filters';
import { useCountUp, type Theme } from '@/lib/theme';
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
  theme: Theme;
  onToggleTheme: () => void;
  /** Region mode: Malaysia only, or Malaysia + Singapore. */
  includeSG: boolean;
  sgCount: number;
  onToggleRegion: () => void;
}

/** Two-segment switch: "MY" (Malaysia only) | "+SG" (add Singapore sites). */
function RegionToggle({ includeSG, sgCount, onToggle }: { includeSG: boolean; sgCount: number; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={includeSG}
      onClick={onToggle}
      title={includeSG ? 'Showing Malaysia + Singapore. Click for Malaysia only.' : `Malaysia only. Click to add ${sgCount} Singapore sites.`}
      aria-label="Include Singapore sites"
      className="flex h-9 shrink-0 items-center rounded-xl border border-line p-0.5 text-[11px] font-semibold sm:text-xs"
    >
      <span className="rounded-lg bg-accent px-1.5 py-1 text-accent-fg sm:px-2">MY</span>
      <span className={includeSG ? 'rounded-lg bg-accent px-1.5 py-1 text-accent-fg sm:px-2' : 'px-1.5 py-1 text-subtle sm:px-2'}>+SG</span>
    </button>
  );
}

interface StatProps {
  label: string;
  value: number;
  format?: (n: number) => string;
  hint?: string;
}

const compact = new Intl.NumberFormat('en-MY', { notation: 'compact', maximumFractionDigits: 1 });

function Stat({ label, value, format = String, hint }: StatProps) {
  const shown = useCountUp(value);
  return (
    <div className="flex shrink-0 items-baseline gap-1.5 rounded-full bg-panel-2/70 px-3 py-1.5">
      <span className="text-sm font-semibold tabular-nums text-fg">{format(shown)}</span>
      <span className="text-[11px] text-muted">{label}</span>
      {hint && <span className="text-[11px] text-subtle">{hint}</span>}
    </div>
  );
}

function IconButton({
  onClick,
  label,
  children,
  disabled,
  desktopOnly,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
  disabled?: boolean;
  desktopOnly?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`${desktopOnly ? 'hidden sm:flex' : 'flex'} h-9 items-center gap-2 rounded-xl px-2 text-sm font-medium text-muted transition-colors hover:bg-panel-2 hover:text-fg disabled:opacity-40 sm:px-2.5`}
    >
      {children}
    </button>
  );
}

export default function AppHeader({
  summary,
  totalFacilities,
  onOpenFramework,
  onExportCsv,
  onToggleSidebar,
  onOpenInsights,
  lastUpdated,
  theme,
  onToggleTheme,
  includeSG,
  sgCount,
  onToggleRegion,
}: AppHeaderProps) {
  return (
    <header className="glass pointer-events-auto flex flex-col gap-2 rounded-2xl px-3 py-2.5 sm:px-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button type="button" onClick={onToggleSidebar} className="rounded-xl p-2 text-muted hover:bg-panel-2 hover:text-fg lg:hidden" aria-label="Open facility directory">
            <ListFilter size={18} />
          </button>
          <MalaysiaFlag className="hidden h-4 w-7 border-0 sm:inline-block" />
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold tracking-tight sm:text-lg">
              <span className="sm:hidden">MY Chips Tracker</span>
              <span className="hidden sm:inline">
                {includeSG ? 'Malaysia & Singapore' : 'Malaysia'}{' '}
                <span className="bg-gradient-to-r from-accent to-orange-500 bg-clip-text text-transparent">Semiconductor</span> Ecosystem
              </span>
            </h1>
            <p className="hidden truncate text-xs text-muted md:block">
              Every fab, OSAT, design house and lab on one live map, tracked against the National Semiconductor Strategy
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <RegionToggle includeSG={includeSG} sgCount={sgCount} onToggle={onToggleRegion} />
          <Link
            href="/careers"
            title="Career roadmap and salaries"
            aria-label="Career roadmap and salaries"
            className="flex h-9 items-center gap-2 rounded-xl px-2 text-sm font-medium text-muted transition-colors hover:bg-panel-2 hover:text-fg sm:px-2.5"
          >
            <GraduationCap size={17} />
            <span className="hidden xl:inline">Careers</span>
          </Link>
          <IconButton onClick={onOpenInsights} label="Insights">
            <BarChart3 size={17} />
            <span className="hidden xl:inline">Insights</span>
          </IconButton>
          <IconButton onClick={onExportCsv} label="Export filtered facilities as CSV" disabled={summary.total === 0} desktopOnly>
            <Download size={17} />
          </IconButton>
          <IconButton onClick={onToggleTheme} label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </IconButton>
          <button
            type="button"
            onClick={onOpenFramework}
            aria-label="NSS targets"
            title="National Semiconductor Strategy targets"
            className="ml-1 flex h-9 items-center gap-2 rounded-xl bg-accent px-3 text-sm font-semibold text-accent-fg shadow-[0_0_24px_-6px_var(--accent)] transition-transform hover:scale-[1.03]"
          >
            <Award size={16} aria-hidden="true" />
            <span className="hidden sm:inline">NSS targets</span>
          </button>
        </div>
      </div>

      {/* Scrolls sideways on phones; the right-edge fade hints there is more. */}
      <div className="flex items-center gap-1.5 overflow-x-auto pr-6 [mask-image:linear-gradient(to_right,black_80%,transparent)] sm:pr-0 sm:[mask-image:none]">
        <Stat label="facilities" value={summary.total} hint={summary.total !== totalFacilities ? `/ ${totalFacilities}` : undefined} />
        <Stat label="NSS champions" value={summary.nssChampions} />
        <Stat label="local-owned" value={summary.localShare} format={(n) => `${n}%`} />
        <Stat label={includeSG ? "states + SG" : "states"} value={summary.states} />
        {summary.workforce > 0 && <Stat label="jobs (est.)" value={summary.workforce} format={(n) => compact.format(n)} />}
        {lastUpdated && (
          <span className="ml-auto hidden shrink-0 items-center gap-1.5 pl-2 text-[11px] text-subtle lg:flex" title={`Last agent run: ${new Date(lastUpdated).toLocaleString()}`}>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-good opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-good" />
            </span>
            <RefreshCw size={11} />
            <span suppressHydrationWarning>Live · news updated {timeAgo(lastUpdated)}</span>
          </span>
        )}
      </div>
    </header>
  );
}
