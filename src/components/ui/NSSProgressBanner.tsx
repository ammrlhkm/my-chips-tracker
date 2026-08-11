// src/components/ui/NSSProgressBanner.tsx
'use client';

import { useState, useEffect } from 'react';
import { NSSMilestone, NSSPillar } from '@/lib/types';
import {
  Award,
  Users,
  Building,
  Target,
  ExternalLink,
  CheckCircle2,
  Clock,
  Zap,
  X
} from 'lucide-react';

const PILLAR_CONFIG: Record<NSSPillar, { label: string; color: string; bg: string }> = {
  TALENT_DEVELOPMENT: { label: 'Talent & Workforce', color: 'text-indigo-400', bg: 'bg-indigo-950/60 border-indigo-800/40' },
  FRONT_END_FABS: { label: 'Front-End Wafer Fabs', color: 'text-blue-400', bg: 'bg-blue-950/60 border-blue-800/40' },
  ADVANCED_PACKAGING: { label: 'Advanced 3D Packaging', color: 'text-emerald-400', bg: 'bg-emerald-950/60 border-emerald-800/40' },
  LOCAL_DESIGN_CHAMPIONS: { label: 'IC Design Champions', color: 'text-purple-400', bg: 'bg-purple-950/60 border-purple-800/40' },
  EQUIPMENT_SUPPLY_CHAIN: { label: 'ATE & Supply Chain', color: 'text-amber-400', bg: 'bg-amber-950/60 border-amber-800/40' },
};

export default function NSSProgressBanner() {
  const [milestones, setMilestones] = useState<NSSMilestone[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [activePillarFilter, setActivePillarFilter] = useState<NSSPillar | 'ALL'>('ALL');

  useEffect(() => {
    fetch('/api/nss-milestones')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setMilestones(data);
        }
      })
      .catch((err) => console.error('Failed to fetch NSS milestones:', err));
  }, []);

  const filteredMilestones = milestones.filter(
    (m) => activePillarFilter === 'ALL' || m.pillar === activePillarFilter
  );

  return (
    <>
      {/* Top Progress Summary Banner */}
      <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-xl text-slate-100 flex flex-wrap items-center justify-between gap-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
          {/* Milestone 1: Engineers Trained Gauge */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Users size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                NSS Engineer Goal 2030
              </div>
              <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <span>12,500</span>
                <span className="text-slate-500 font-normal">/ 60,000 Trained</span>
                <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800/50">21%</span>
              </div>
            </div>
          </div>

          {/* Milestone 2: Approved E&E Investments */}
          <div className="flex items-center gap-2.5 border-l border-slate-800 pl-4">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Zap size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Approved E&E Investment
              </div>
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <span>RM319 Billion</span>
                <span className="text-slate-500 font-normal">/ RM500B Goal</span>
              </div>
            </div>
          </div>

          {/* Milestone 3: Active Front-End Fabs */}
          <div className="flex items-center gap-2.5 border-l border-slate-800 pl-4 hidden md:flex">
            <div className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Building size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Front-End Wafer Fabs
              </div>
              <div className="text-xs font-bold text-blue-300">
                3 Mega-Fabs Operational <span className="text-slate-400 font-normal">(Kulim & Kuching)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Toggle Action */}
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-900/80 to-indigo-900/80 hover:from-purple-800 hover:to-indigo-800 text-white font-semibold text-xs rounded-lg border border-purple-700/50 shadow-md transition-all cursor-pointer"
        >
          <Award size={14} className="text-purple-300" />
          <span>NSS Strategy Roadmap</span>
          <span className="bg-purple-950 text-purple-200 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
            {milestones.length} Policy Targets
          </span>
        </button>
      </div>

      {/* NSS Strategy Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div>
                <div className="flex items-center gap-2">
                  <Award className="text-emerald-400" size={20} />
                  <h3 className="text-lg font-bold text-white">
                    National Semiconductor Strategy (NSS) Roadmap & Policy Tracker
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Official strategic policy targets aligned with Ministry of Investment, Trade and Industry (MITI) and National Semiconductor Strategy.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Pillar Filter Tabs */}
            <div className="p-3 bg-slate-950 border-b border-slate-800 flex flex-wrap gap-1.5 text-xs">
              <button
                onClick={() => setActivePillarFilter('ALL')}
                className={`px-3 py-1 rounded-lg border font-medium transition-all ${
                  activePillarFilter === 'ALL'
                    ? 'bg-purple-900/60 border-purple-700 text-white shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                All Pillars ({milestones.length})
              </button>

              {(Object.keys(PILLAR_CONFIG) as NSSPillar[]).map((pillarKey) => {
                const conf = PILLAR_CONFIG[pillarKey];
                const count = milestones.filter((m) => m.pillar === pillarKey).length;
                const isActive = activePillarFilter === pillarKey;

                return (
                  <button
                    key={pillarKey}
                    onClick={() => setActivePillarFilter(pillarKey)}
                    className={`px-3 py-1 rounded-lg border text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-slate-800 border-slate-700 text-white font-semibold shadow-sm'
                        : 'bg-slate-900/50 border-slate-800/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className={conf.color}>{conf.label}</span>
                    <span className="ml-1.5 text-[10px] font-mono opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Milestones List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {filteredMilestones.map((item) => {
                const pillarConf = PILLAR_CONFIG[item.pillar];
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border ${pillarConf.bg} transition-all space-y-2.5`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border bg-slate-950/80 ${pillarConf.color}`}>
                        {pillarConf.label}
                      </span>

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        item.status === 'ACHIEVED'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {item.status === 'ACHIEVED' ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                        <span>{item.status.replace(/_/g, ' ')}</span>
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{item.initiative_name}</h4>

                    <div className="text-xs text-slate-300 space-y-1 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                      <div><strong className="text-slate-400">Target Objective:</strong> {item.target_objective}</div>
                      <div><strong className="text-emerald-400">Current Milestone:</strong> {item.current_progress}</div>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 font-mono">
                      <span>Source: {item.source_document}</span>
                      {item.source_url && (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-purple-400 hover:text-purple-300 font-sans font-semibold transition-colors"
                        >
                          <span>Verify Official Source</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
