// src/components/ui/FacilityDetailDrawer.tsx
'use client';

import { useState, useEffect } from 'react';
import { SemiconductorFacility, IndustrySegment, CompanyOwnership, NSSMilestone } from '@/lib/types';
import { X, ExternalLink, MapPin, Building2, Cpu, Globe, Award, Users, Calendar, Zap, Phone } from 'lucide-react';

interface FacilityDetailDrawerProps {
  facility: SemiconductorFacility | null;
  onClose: () => void;
}

const SEGMENT_LABELS: Record<IndustrySegment, { label: string; color: string; border: string; bg: string }> = {
  IC_DESIGN: { label: 'IC Design', color: 'text-purple-800', border: 'border-purple-200', bg: 'bg-purple-100' },
  WAFER_FAB: { label: 'Wafer Fab', color: 'text-blue-800', border: 'border-blue-200', bg: 'bg-blue-100' },
  OSAT_ATP: { label: 'OSAT / Packaging', color: 'text-emerald-800', border: 'border-emerald-200', bg: 'bg-emerald-100' },
  ATE_EQUIPMENT: { label: 'ATE / Equipment', color: 'text-amber-800', border: 'border-amber-200', bg: 'bg-amber-100' },
  MATERIALS_CHEMICALS: { label: 'Materials & Chemicals', color: 'text-rose-800', border: 'border-rose-200', bg: 'bg-rose-100' },
  R_AND_D_ACADEMIA: { label: 'R&D / Academia', color: 'text-indigo-800', border: 'border-indigo-200', bg: 'bg-indigo-100' },
  DATA_CENTER_AI: { label: 'Data Center & AI', color: 'text-cyan-800', border: 'border-cyan-200', bg: 'bg-cyan-100' },
};

const OWNERSHIP_BADGES: Record<CompanyOwnership, { label: string; style: string }> = {
  LOCAL_MNC: { label: 'Local MNC', style: 'bg-sky-100 text-sky-800 border-sky-200' },
  FOREIGN_MNC: { label: 'Foreign MNC', style: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  LOCAL_SME_STARTUP: { label: 'Local SME / Startup', style: 'bg-amber-100 text-amber-800 border-amber-200' },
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
    color: 'text-slate-800',
    border: 'border-slate-200',
    bg: 'bg-slate-100',
  };

  const ownershipInfo = OWNERSHIP_BADGES[facility.ownership_type] || {
    label: facility.ownership_type?.replace(/_/g, ' ') || 'Enterprise',
    style: 'bg-slate-100 text-slate-800 border-slate-200',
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

  // Construct exact building address search URL for Google Maps
  const exactAddressQuery = facility.address
    ? `${facility.address}, ${facility.state}, Malaysia`
    : `${facility.name}, ${facility.state}, Malaysia`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(exactAddressQuery)}`;

  return (
    <>
      {/* Backdrop for easy click-outside dismiss */}
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-40 transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modern Enterprise Slide-over Drawer Panel */}
      <div
        className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white border-l border-slate-200 shadow-2xl z-50 p-6 flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-in-out animate-in slide-in-from-right duration-300 text-slate-900 font-sans"
        role="dialog"
        aria-modal="true"
        aria-label={facility.name}
      >
        {/* Drawer Main Body */}
        <div className="flex flex-col gap-6">
          {/* Header Bar with Segment Tag & Close Button */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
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
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-hidden cursor-pointer"
              aria-label="Close panel"
            >
              <X size={20} />
            </button>
          </div>

          {/* Title & Parent Entity */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {facility.name}
            </h2>
            {facility.parent_company && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1 font-medium">
                <Building2 size={14} className="text-slate-400" />
                <span>Parent: {facility.parent_company}</span>
              </p>
            )}
          </div>

          {/* NSS Champion Highlight Status */}
          {facility.is_nss_champion && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-3 shadow-2xs">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                <Award size={18} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                  NSS Champion Facility
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                  Key strategic facility aligned with National Semiconductor Strategy (NSS) targets and MIDA investment incentives.
                </p>
              </div>
            </div>
          )}

          {/* NSS & Government Strategy Alignment Section */}
          {facilityMilestones.length > 0 && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1.5">
                <Zap size={14} className="text-amber-600" />
                <span>NSS &amp; Government Strategy Alignment</span>
              </h4>

              {facilityMilestones.map((m) => (
                <div key={m.id} className="space-y-1.5 text-xs text-slate-800 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 leading-tight">{m.initiative_name}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                      m.status === 'ACHIEVED' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}>
                      {m.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed"><strong className="text-slate-800">Target:</strong> {m.target_objective}</p>
                  <p className="text-[11px] text-emerald-700 leading-relaxed"><strong className="text-emerald-900">Progress:</strong> {m.current_progress}</p>
                  <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between pt-1">
                    <span>Source: {m.source_document}</span>
                    {m.source_url && (
                      <a
                        href={m.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-amber-700 hover:text-amber-900 font-sans font-semibold transition-colors"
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

          {/* Region, Address (Direct Clickable Google Maps Hyperlink) & Industrial Zone */}
          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block transition-colors"
              title="Click to view exact physical location in Google Maps"
            >
              <div className="flex items-start gap-2.5 text-xs text-slate-700">
                <MapPin size={16} className="text-amber-600 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div>
                  <span className="font-semibold text-slate-900 group-hover:text-amber-700 group-hover:underline flex items-center gap-1.5">
                    <span>{facility.industrial_zone ? `${facility.industrial_zone}, ${facility.state}` : facility.state}</span>
                    <ExternalLink size={11} className="text-slate-400 group-hover:text-amber-600 shrink-0" />
                  </span>
                  <span className="text-slate-600 block mt-0.5 leading-relaxed group-hover:text-amber-800 font-medium">
                    {facility.address}
                  </span>
                </div>
              </div>
            </a>

            {(facility.estimated_workforce || facility.year_established) && (
              <div className="flex items-center gap-4 pt-2 border-t border-slate-200 text-xs text-slate-600">
                {facility.estimated_workforce && (
                  <div className="flex items-center gap-1.5">
                    <Users size={14} className="text-slate-400" />
                    <span>~{facility.estimated_workforce.toLocaleString()} employees</span>
                  </div>
                )}
                {facility.year_established && (
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-slate-400" />
                    <span>Est. {facility.year_established}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Description */}
          {facility.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Facility Overview
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed font-normal">
                {facility.description}
              </p>
            </div>
          )}

          {/* Technical Capabilities & Competencies */}
          {capabilitiesList.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu size={14} className="text-amber-600" />
                <span>Technical Capabilities &amp; Process Nodes</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {capabilitiesList.map((cap, idx) => (
                  <span
                    key={idx}
                    className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs px-2.5 py-1 rounded-md font-mono transition-colors shadow-2xs"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Control */}
        <div className="pt-6 mt-6 border-t border-slate-200">
          <a
            href={websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-medium text-xs rounded-md shadow-2xs transition-all cursor-pointer"
          >
            <Globe size={15} />
            <span>Visit Corporate Site &amp; Research</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </>
  );
}
