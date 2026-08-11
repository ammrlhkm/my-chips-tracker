// src/components/ui/NSSProgressBanner.tsx
'use client';

import { useState, useEffect } from 'react';
import { NSSHeadlineTarget } from '@/lib/types';
import {
  Award,
  Users,
  Building,
  ExternalLink,
  Zap,
  X,
  Calendar,
  ChevronRight,
  TrendingUp,
  Layers,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function NSSProgressBanner() {
  const [targets, setTargets] = useState<NSSHeadlineTarget[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('target-1');

  useEffect(() => {
    fetch('/api/nss-milestones')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setTargets(data);
          if (data.length > 0 && data[0].id) {
            setSelectedTargetId(data[0].id);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch NSS targets:', err));
  }, []);

  const selectedTarget = targets.find((t) => t.id === selectedTargetId) || targets[0];

  return (
    <>
      {/* Top Headline Strategy Progress Banner */}
      <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-xl text-slate-100 flex flex-wrap items-center justify-between gap-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
          {/* Target 1: Investments */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <TrendingUp size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                NSS Target 1: Investment
              </div>
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <span>RM319.5 Billion</span>
                <span className="text-slate-500 font-normal">/ RM500B Goal</span>
                <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800/50">64%</span>
              </div>
            </div>
          </div>

          {/* Target 4: Talent Engine */}
          <div className="flex items-center gap-2.5 border-l border-slate-800 pl-4">
            <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Users size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                NSS Target 4: Talent
              </div>
              <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <span>25,000</span>
                <span className="text-slate-500 font-normal">/ 60,000 Engineers</span>
                <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-950 px-1.5 py-0.2 rounded border border-indigo-800/50">42%</span>
              </div>
            </div>
          </div>

          {/* Target 5: Fiscal Framework */}
          <div className="flex items-center gap-2.5 border-l border-slate-800 pl-4 hidden md:flex">
            <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Zap size={16} />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                NSS Target 5: Fiscal Support
              </div>
              <div className="text-xs font-bold text-purple-300">
                RM14.2B Committed <span className="text-slate-400 font-normal">/ RM25B Support</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Toggle Action */}
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-3.5 py-1.5 bg-gradient-to-r from-purple-900/90 to-indigo-900/90 hover:from-purple-800 hover:to-indigo-800 text-white font-semibold text-xs rounded-lg border border-purple-700/50 shadow-md transition-all cursor-pointer"
        >
          <Award size={14} className="text-purple-300" />
          <span>Official NSS Framework (3 Phases & 5 Targets)</span>
          <span className="bg-purple-950 text-purple-200 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
            {targets.length || 5} Headline Targets
          </span>
        </button>
      </div>

      {/* Official NSS Framework Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col h-[88vh] overflow-hidden">
            {/* Modal Header with 3 Phases Overview */}
            <div className="p-5 border-b border-slate-800 flex flex-col gap-3 bg-slate-950/70 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="text-emerald-400" size={22} />
                  <h3 className="text-lg font-bold text-white">
                    National Semiconductor Strategy (NSS) — Official MITI & CREST Framework
                  </h3>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* 3 Strategic Phases Bar */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
                <div className="bg-blue-950/50 border border-blue-800/40 p-2.5 rounded-xl text-xs space-y-0.5">
                  <div className="font-bold text-blue-300 flex items-center gap-1.5">
                    <span className="bg-blue-900 text-blue-200 px-1.5 py-0.2 rounded text-[10px]">Phase 1</span>
                    <span>Building Foundations</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">Modernising OSAT, advanced packaging & trailing edge/power fabs.</p>
                </div>

                <div className="bg-indigo-950/50 border border-indigo-800/40 p-2.5 rounded-xl text-xs space-y-0.5">
                  <div className="font-bold text-indigo-300 flex items-center gap-1.5">
                    <span className="bg-indigo-900 text-indigo-200 px-1.5 py-0.2 rounded text-[10px]">Phase 2</span>
                    <span>Moving to the Frontier</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">Cutting edge logic/memory chips & fabless integration.</p>
                </div>

                <div className="bg-purple-950/50 border border-purple-800/40 p-2.5 rounded-xl text-xs space-y-0.5">
                  <div className="font-bold text-purple-300 flex items-center gap-1.5">
                    <span className="bg-purple-900 text-purple-200 px-1.5 py-0.2 rounded text-[10px]">Phase 3</span>
                    <span>Innovating at the Frontier</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">World-class Malaysian design, ATE equipment & global R&D hub.</p>
                </div>
              </div>
            </div>

            {/* Modal Body: Left Sidebar (5 Headline Targets) + Right Content (Target Progress & Updates) */}
            <div className="flex flex-1 overflow-hidden">
              {/* Left Sidebar: 5 Headline Targets Selection */}
              <div className="w-72 sm:w-80 bg-slate-950/80 border-r border-slate-800 p-3 overflow-y-auto shrink-0 flex flex-col gap-2">
                <div className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider px-2 py-1">
                  5 Headline Policy Targets ({targets.length})
                </div>

                {targets.map((t, idx) => {
                  const isSelected = t.id === selectedTargetId;

                  return (
                    <button
                      key={t.id || idx}
                      onClick={() => setSelectedTargetId(t.id)}
                      className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex flex-col gap-1.5 cursor-pointer ${
                        isSelected
                          ? 'bg-slate-800 border-purple-600/80 shadow-md ring-1 ring-purple-500/40'
                          : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wide">
                          Target #{t.target_number || idx + 1}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800/50">
                          {t.progress_percent || 50}%
                        </span>
                      </div>

                      <div className="font-bold text-white text-xs leading-snug line-clamp-2">
                        {t.title}
                      </div>

                      <div className="text-[10px] text-slate-400 flex items-center justify-between pt-0.5">
                        <span className="text-slate-300 font-medium">{t.metric_goal}</span>
                        <ChevronRight size={12} className={isSelected ? 'text-purple-400' : 'text-slate-600'} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Content Area: Active Target Progress Gauge & Verified News Feed */}
              {selectedTarget && (
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-900">
                  {/* Target Overview Card */}
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-lg">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase text-purple-400 tracking-wider">
                        Official Target #{selectedTarget.target_number}
                      </span>
                      <span className="text-xs font-semibold text-blue-400 bg-blue-950/80 border border-blue-800 px-2.5 py-0.5 rounded-full">
                        {selectedTarget.phase_name || selectedTarget.phase}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-white leading-snug">
                      {selectedTarget.title}
                    </h3>

                    {/* Progress Bar Gauge */}
                    <div className="space-y-1.5 bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-300">National Achievement Status:</span>
                        <span className="font-bold text-emerald-400">{selectedTarget.current_achievement}</span>
                      </div>

                      <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                          style={{ width: `${selectedTarget.progress_percent || 50}%` }}
                        />
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-normal bg-slate-900/40 p-3 rounded-xl border border-slate-800/80">
                      <strong className="text-slate-200">Policy Objective:</strong> {selectedTarget.description}
                    </p>
                  </div>

                  {/* Chronological News & Verified Articles Feed */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <Calendar size={14} className="text-purple-400" />
                      <span>Verified News & Industry Releases ({selectedTarget.updates?.length || 0})</span>
                    </h4>

                    <div className="space-y-3.5 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-800">
                      {(selectedTarget.updates || []).map((item) => (
                        <div
                          key={item.id}
                          className="relative pl-8 bg-slate-950/60 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-2"
                        >
                          <div className="absolute left-2.5 top-5 w-2.5 h-2.5 rounded-full bg-purple-500 ring-4 ring-slate-950" />

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-indigo-400 font-mono bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/50">
                              {item.date}
                            </span>

                            {item.entity_linked && (
                              <span className="text-[10px] font-semibold text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                                {item.entity_linked}
                              </span>
                            )}
                          </div>

                          <h5 className="text-sm font-bold text-white leading-tight">
                            {item.title}
                          </h5>

                          <p className="text-xs text-slate-300 leading-relaxed">
                            {item.summary}
                          </p>

                          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-900 font-mono">
                            <span>Source: {item.source_name}</span>
                            {item.source_url && (
                              <a
                                href={item.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 text-purple-400 hover:text-purple-300 font-sans font-semibold text-xs transition-colors"
                              >
                                <span>Verify Article</span>
                                <ExternalLink size={12} />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
