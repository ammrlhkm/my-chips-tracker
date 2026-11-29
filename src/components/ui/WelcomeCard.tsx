// src/components/ui/WelcomeCard.tsx
'use client';

import { useEffect, useState } from 'react';
import { MousePointerClick, Search, Sparkles, X } from 'lucide-react';

interface WelcomeCardProps {
  facilityCount: number;
  stateCount: number;
  onOpenInsights: () => void;
}

const KEY = 'welcome-dismissed-v1';

/** First-visit orientation card; dismissal is remembered per browser. */
export default function WelcomeCard({ facilityCount, stateCount, onOpenInsights }: WelcomeCardProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(KEY) === '1';
    } catch {
      /* storage unavailable: show once per load */
    }
    // Reading persisted UI state from localStorage (external system).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!dismissed) setOpen(true);
  }, []);

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
  };

  if (!open) return null;

  return (
    <div className="glass animate-rise pointer-events-auto w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl p-4" role="dialog" aria-label="Welcome">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-accent">
          <Sparkles size={16} />
          <span className="text-xs font-semibold uppercase tracking-wider">Welcome</span>
        </div>
        <button type="button" onClick={close} className="rounded-lg p-1 text-subtle hover:bg-panel-2 hover:text-fg" aria-label="Dismiss">
          <X size={15} />
        </button>
      </div>
      <h2 className="mt-2 text-base font-semibold leading-snug">
        {facilityCount} chip facilities across {stateCount} states, on one live map.
      </h2>
      <ul className="mt-3 space-y-2 text-xs text-muted">
        <li className="flex gap-2"><MousePointerClick size={14} className="mt-0.5 shrink-0 text-accent" /> Click a glowing dot or cluster to explore a site and its news.</li>
        <li className="flex gap-2"><Search size={14} className="mt-0.5 shrink-0 text-accent" /> Press <kbd className="rounded border border-line bg-panel-2 px-1 font-mono">/</kbd> to search by company, park or capability.</li>
      </ul>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={close} className="flex-1 rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-fg hover:brightness-110">
          Start exploring
        </button>
        <button
          type="button"
          onClick={() => {
            close();
            onOpenInsights();
          }}
          className="rounded-xl border border-line px-3 py-2 text-sm font-medium text-muted hover:bg-panel-2 hover:text-fg"
        >
          See insights
        </button>
      </div>
    </div>
  );
}
