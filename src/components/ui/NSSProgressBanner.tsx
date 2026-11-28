// src/components/ui/NSSProgressBanner.tsx
'use client';

import { useState, useEffect } from 'react';
import { NSSHeadlineTarget } from '@/lib/types';
import {
  Award,
  ExternalLink,
  X,
  Calendar,
  ChevronRight,
} from 'lucide-react';

interface NSSProgressBannerProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function NSSProgressBanner({ isOpen, onClose }: NSSProgressBannerProps) {
  const [targets, setTargets] = useState<NSSHeadlineTarget[]>([]);
  const [internalShowModal, setInternalShowModal] = useState(false);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('target-1');

  const showModal = isOpen !== undefined ? isOpen : internalShowModal;
  const handleClose = onClose || (() => setInternalShowModal(false));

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
      {/* Official NSS Framework Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-lg shadow-2xl flex flex-col h-[88vh] overflow-hidden text-slate-900 font-sans">
            {/* Modal Header with 3 Phases Overview */}
            <div className="p-5 border-b border-slate-200 flex flex-col gap-3 bg-white shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="text-amber-600" size={20} />
                  <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
                    National Semiconductor Strategy (NSS) — Framework &amp; Headline Targets
                  </h3>
                </div>

                <button
                  onClick={handleClose}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* 3 Strategic Phases: Clean flat slate background headers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div className="bg-slate-100 p-3 rounded-md text-xs space-y-1">
                  <div className="font-semibold text-slate-900 flex items-center gap-2">
                    <span className="font-mono text-[10px] text-amber-700 font-bold uppercase">Phase 1</span>
                    <span>Building Foundations</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">Modernising OSAT, advanced packaging &amp; trailing edge power fabs.</p>
                </div>

                <div className="bg-slate-100 p-3 rounded-md text-xs space-y-1">
                  <div className="font-semibold text-slate-900 flex items-center gap-2">
                    <span className="font-mono text-[10px] text-amber-700 font-bold uppercase">Phase 2</span>
                    <span>Moving to the Frontier</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">Cutting edge logic/memory chips &amp; fabless integration.</p>
                </div>

                <div className="bg-slate-100 p-3 rounded-md text-xs space-y-1">
                  <div className="font-semibold text-slate-900 flex items-center gap-2">
                    <span className="font-mono text-[10px] text-amber-700 font-bold uppercase">Phase 3</span>
                    <span>Innovating at the Frontier</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">World-class Malaysian design, ATE equipment &amp; R&amp;D hubs.</p>
                </div>
              </div>
            </div>

            {/* Modal Body: Clean Flat 2-Column Layout */}
            <div className="flex flex-1 overflow-hidden">
              {/* Target List (Left): Flat list items with active left-border indicator */}
              <div className="w-72 sm:w-80 bg-white border-r border-slate-200 overflow-y-auto shrink-0 flex flex-col divide-y divide-slate-100">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 bg-slate-50 border-b border-slate-200">
                  5 Headline Policy Targets
                </div>

                {targets.map((t, idx) => {
                  const isSelected = t.id === selectedTargetId;

                  return (
                    <button
                      key={t.id || idx}
                      onClick={() => setSelectedTargetId(t.id)}
                      className={`w-full text-left p-4 text-xs transition-colors flex flex-col gap-1 cursor-pointer ${
                        isSelected
                          ? 'border-l-4 border-l-amber-600 bg-amber-50/50 text-slate-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-amber-700 uppercase tracking-wide">
                          Target #{t.target_number || idx + 1}
                        </span>
                        <span className="text-xs font-medium text-slate-600 font-mono">
                          {t.progress_percent || 50}%
                        </span>
                      </div>

                      <div className="font-semibold text-slate-900 text-xs leading-snug">
                        {t.title}
                      </div>

                      <div className="text-xs text-slate-500 flex items-center justify-between pt-1 font-normal">
                        <span className="truncate">{t.metric_goal}</span>
                        <ChevronRight size={13} className={isSelected ? 'text-amber-600' : 'text-slate-400'} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Content Area: Single-Color Progress Bar & Flat Editorial News Feed */}
              {selectedTarget && (
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
                  {/* Target Overview Header */}
                  <div className="space-y-4 pb-4 border-b border-slate-200">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-amber-700 uppercase tracking-wider">
                        Official Target #{selectedTarget.target_number}
                      </span>
                      <span className="text-slate-500 font-normal">
                        {selectedTarget.phase_name || selectedTarget.phase}
                      </span>
                    </div>

                    <h3 className="text-xl font-semibold text-slate-900 leading-snug tracking-tight">
                      {selectedTarget.title}
                    </h3>

                    {/* Progress Bar: Clean single-color amber-600 progress bar */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-xs text-slate-700 font-medium">
                        <span>National Achievement Status: {selectedTarget.current_achievement}</span>
                        <span className="font-mono text-amber-700 font-semibold">{selectedTarget.progress_percent || 50}% Achieved</span>
                      </div>

                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className="bg-amber-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${selectedTarget.progress_percent || 50}%` }}
                        />
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-normal pt-1">
                      <strong className="text-slate-800 font-semibold">Policy Mandate:</strong> {selectedTarget.description}
                    </p>
                  </div>

                  {/* Chronological News: Flat Editorial Article List with Hairline Dividers */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                      <Calendar size={14} className="text-amber-600" />
                      <span>Verified Press Releases &amp; Milestones ({selectedTarget.updates?.length || 0})</span>
                    </h4>

                    <div className="divide-y divide-slate-200 border-t border-slate-200">
                      {(selectedTarget.updates || []).map((item) => (
                        <article key={item.id} className="py-4 space-y-2 text-slate-900">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-amber-700">
                              {item.date}
                            </span>
                            {item.entity_linked && (
                              <span className="text-slate-500 font-normal">
                                {item.entity_linked}
                              </span>
                            )}
                          </div>

                          <h5 className="text-sm font-semibold text-slate-900 leading-snug">
                            {item.title}
                          </h5>

                          <p className="text-xs text-slate-600 leading-relaxed font-normal">
                            {item.summary}
                          </p>

                          <div className="text-xs text-slate-500 flex items-center justify-between pt-1 font-normal">
                            <span>Source: {item.source_name}</span>
                            {item.source_url && (
                              <a
                                href={item.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-amber-600 hover:underline font-medium transition-colors"
                              >
                                <span>Verify Article</span>
                                <ExternalLink size={12} />
                              </a>
                            )}
                          </div>
                        </article>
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
