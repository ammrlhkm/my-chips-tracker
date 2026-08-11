// src/components/ui/FacilityDetailDrawer.tsx
'use client';

import { useState, useEffect } from 'react';
import { SemiconductorFacility, IndustrySegment, CompanyOwnership, NSSMilestone } from '@/lib/types';
import { X, ExternalLink, MapPin, Building2, Cpu, Globe, Award, Users, Calendar, CheckCircle2, Clock, Zap } from 'lucide-react';

interface FacilityDetailDrawerProps {
  facility: SemiconductorFacility | null;
  onClose: () => void;
}

const SEGMENT_LABELS: Record<IndustrySegment, { label: string; color: string; border: string; bg: string }> = {
  IC_DESIGN: { label: 'IC Design', color: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-500/10' },
  WAFER_FAB: { label: 'Wafer Fab', color: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-500/10' },
  OSAT_ATP: { label: 'OSAT / Packaging', color: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' },
  ATE_EQUIPMENT: { label: 'ATE / Equipment', color: 'text-amber-400', border: 'border-amber-500/30', bg: 'bg-amber-500/10' },
  MATERIALS_CHEMICALS: { label: 'Materials & Chemicals', color: 'text-rose-400', border: 'border-rose-500/30', bg: 'bg-rose-500/10' },
  R_AND_D_ACADEMIA: { label: 'R&D / Academia', color: 'text-indigo-400', border: 'border-indigo-500/30', bg: 'bg-indigo-500/10' },
  DATA_CENTER_AI: { label: 'Data Center & AI', color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/10' },
};

const OWNERSHIP_BADGES: Record<CompanyOwnership, { label: string; style: string }> = {
  LOCAL_MNC: { label: 'Local MNC', style: 'bg-sky-500/10 text-sky-300 border-sky-500/30' },
  FOREIGN_MNC: { label: 'Foreign MNC', style: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30' },
  LOCAL_SME_STARTUP: { label: 'Local SME / Startup', style: 'bg-amber-500/10 text-amber-300 border-amber-500/30' },
};

export default function FacilityDetailDrawer({ facility, onClose }: FacilityDetailDrawerProps) {
  const [milestones, setMilestones] = useState<NSSMilestone[]>([]);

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

  if (!facility) return null;

  const facilityMilestones = milestones.filter(
    (m) => m.facility_slug === facility.slug
  );

  const segmentInfo = SEGMENT_LABELS[facility.segment] || {
    label: facility.segment?.replace(/_/g, ' ') || 'Semiconductor',
    color: 'text-slate-300',
    border: 'border-slate-700',
    bg: 'bg-slate-800',
  };

  const ownershipInfo = OWNERSHIP_BADGES[facility.ownership_type] || {
    label: facility.ownership_type?.replace(/_/g, ' ') || 'Enterprise',
    style: 'bg-slate-800 text-slate-300 border-slate-700',
  };

  const capabilitiesList: string[] = Array.isArray(facility.capabilities)
    ? facility.capabilities
    : typeof facility.capabilities === 'string'
    ? (function () {
        try {
          return JSON.parse(facility.capabilities);
        } catch {
          return [facility.capabilities];
        }
      })()
    : [];

  const websiteUrl = facility.website_url || `https://www.google.com/search?q=${encodeURIComponent(facility.name)}`;

  return (
    <>
      {/* Backdrop for easy click-outside dismiss */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modern Slide-over Drawer Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl z-50 p-6 flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-in-out animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-modal="true"
        aria-label={facility.name}
      >
        {/* Drawer Main Body */}
        <div className="flex flex-col gap-6">
          {/* Header Bar with Segment Tag & Close Button */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${segmentInfo.bg} ${segmentInfo.color} ${segmentInfo.border}`}
              >
                {segmentInfo.label}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full border ${ownershipInfo.style}`}
              >
                {ownershipInfo.label}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-hidden"
              aria-label="Close panel"
            >
              <X size={20} />
            </button>
          </div>

          {/* Title & Parent Entity */}
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight leading-snug">
              {facility.name}
            </h2>
            {facility.parent_company && (
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1 font-medium">
                <Building2 size={14} className="text-slate-500" />
                <span>Parent: {facility.parent_company}</span>
              </p>
            )}
          </div>

          {/* NSS Champion Highlight Status */}
          {facility.is_nss_champion && (
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3.5 flex items-start gap-3 shadow-inner">
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
                <Award size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  NSS Champion Facility
                </h4>
                <p className="text-xs text-emerald-400/80 mt-0.5 leading-relaxed">
                  Key strategic facility aligned with National Semiconductor Strategy (NSS) targets and MIDA investment incentives.
                </p>
              </div>
            </div>
          )}

          {/* NSS & Government Strategy Alignment Section */}
          {facilityMilestones.length > 0 && (
            <div className="space-y-2 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
                <Zap size={14} className="text-purple-400" />
                <span>NSS & Government Strategy Alignment</span>
              </h4>

              {facilityMilestones.map((m) => (
                <div key={m.id} className="space-y-1.5 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white leading-tight">{m.initiative_name}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      m.status === 'ACHIEVED' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {m.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed"><strong className="text-slate-300">Target:</strong> {m.target_objective}</p>
                  <p className="text-[11px] text-emerald-400/90 leading-relaxed"><strong className="text-emerald-300">Progress:</strong> {m.current_progress}</p>
                  <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between pt-1">
                    <span>Source: {m.source_document}</span>
                    {m.source_url && (
                      <a
                        href={m.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-purple-400 hover:text-purple-300 font-sans font-semibold transition-colors"
                      >
                        <span>Verify Source</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Region, Address & Industrial Zone */}
          <div className="space-y-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
            <div className="flex items-start gap-2.5 text-xs text-slate-300">
              <MapPin size={16} className="text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white block">
                  {facility.industrial_zone ? `${facility.industrial_zone}, ${facility.state}` : facility.state}
                </span>
                <span className="text-slate-400 block mt-0.5 leading-relaxed">
                  {facility.address}
                </span>
              </div>
            </div>

            {(facility.estimated_workforce || facility.year_established) && (
              <div className="flex items-center gap-4 pt-2 border-t border-slate-800/60 text-xs text-slate-400">
                {facility.estimated_workforce && (
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-slate-500" />
                    <span>~{facility.estimated_workforce.toLocaleString()} employees</span>
                  </div>
                )}
                {facility.year_established && (
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-slate-500" />
                    <span>Est. {facility.year_established}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Description */}
          {facility.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Facility Overview
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed font-normal">
                {facility.description}
              </p>
            </div>
          )}

          {/* Technical Capabilities & Competencies */}
          {capabilitiesList.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu size={14} className="text-purple-400" />
                <span>Technical Capabilities & Process Nodes</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {capabilitiesList.map((cap, idx) => (
                  <span
                    key={idx}
                    className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs px-2.5 py-1 rounded-md font-mono transition-colors shadow-xs"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-6 mt-6 border-t border-slate-800/80">
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 text-white font-medium text-xs rounded-xl shadow-lg shadow-purple-900/30 transition-all focus:outline-hidden"
          >
            <Globe size={15} />
            <span>Visit Corporate Site & Research</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </>
  );
}
