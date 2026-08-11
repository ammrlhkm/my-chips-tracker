// src/components/ui/LeftSidebar.tsx
'use client';

import { useState, useMemo, useEffect } from 'react';
import { SemiconductorFacility, IndustrySegment } from '@/lib/types';
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Building2,
  Cpu,
  Layers,
  Globe,
  Sparkles,
  X,
  Check
} from 'lucide-react';

const SEGMENT_OPTIONS: { id: IndustrySegment; label: string; color: string }[] = [
  { id: 'IC_DESIGN', label: 'IC Design', color: 'bg-purple-600' },
  { id: 'WAFER_FAB', label: 'Wafer Fab', color: 'bg-blue-600' },
  { id: 'OSAT_ATP', label: 'OSAT / Packaging', color: 'bg-emerald-600' },
  { id: 'ATE_EQUIPMENT', label: 'ATE / Equipment', color: 'bg-amber-600' },
  { id: 'MATERIALS_CHEMICALS', label: 'Materials & Chemicals', color: 'bg-rose-600' },
  { id: 'R_AND_D_ACADEMIA', label: 'R&D / Academia', color: 'bg-indigo-600' },
  { id: 'DATA_CENTER_AI', label: 'Data Center AI', color: 'bg-cyan-600' },
];

const STATE_OPTIONS = [
  'Penang',
  'Kedah',
  'Selangor',
  'Melaka',
  'Johor',
  'Perak',
  'Sarawak',
  'Negeri Sembilan',
  'Kuala Lumpur',
];

const OWNERSHIP_OPTIONS = [
  { id: 'FOREIGN_MNC', label: 'Foreign MNC' },
  { id: 'LOCAL_MNC', label: 'Local MNC' },
  { id: 'LOCAL_SME_STARTUP', label: 'Local SME / Startup' },
];

interface LeftSidebarProps {
  facilities: SemiconductorFacility[];
  selectedFacility: SemiconductorFacility | null;
  onFacilitySelect: (facility: SemiconductorFacility) => void;
  onFilteredFacilitiesChange: (filtered: SemiconductorFacility[]) => void;
  onFlyToFacility?: (facility: SemiconductorFacility) => void;
}

export default function LeftSidebar({
  facilities,
  selectedFacility,
  onFacilitySelect,
  onFilteredFacilitiesChange,
  onFlyToFacility,
}: LeftSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSegments, setSelectedSegments] = useState<IndustrySegment[]>(
    SEGMENT_OPTIONS.map((s) => s.id)
  );
  const [selectedStates, setSelectedStates] = useState<string[]>(STATE_OPTIONS);
  const [selectedOwnership, setSelectedOwnership] = useState<string[]>(
    OWNERSHIP_OPTIONS.map((o) => o.id)
  );

  const [activeTab, setActiveTab] = useState<'facilities' | 'filters'>('facilities');

  // Filter facilities based on search, segments, states, and ownership
  const filteredFacilities = useMemo(() => {
    return facilities.filter((item) => {
      // 1. Segment filter
      if (!selectedSegments.includes(item.segment)) return false;

      // 2. State filter
      if (selectedStates.length > 0 && !selectedStates.includes(item.state)) return false;

      // 3. Ownership filter
      if (selectedOwnership.length > 0 && !selectedOwnership.includes(item.ownership_type)) return false;

      // 4. Search query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = item.name.toLowerCase().includes(q);
        const parentMatch = item.parent_company?.toLowerCase().includes(q) || false;
        const zoneMatch = item.industrial_zone?.toLowerCase().includes(q) || false;
        const stateMatch = item.state.toLowerCase().includes(q);
        const capMatch = item.capabilities?.some((cap) => cap.toLowerCase().includes(q)) || false;

        if (!nameMatch && !parentMatch && !zoneMatch && !stateMatch && !capMatch) {
          return false;
        }
      }

      return true;
    });
  }, [facilities, selectedSegments, selectedStates, selectedOwnership, searchQuery]);

  // Notify parent of filtered facilities whenever filtered list updates
  useEffect(() => {
    onFilteredFacilitiesChange(filteredFacilities);
  }, [filteredFacilities, onFilteredFacilitiesChange]);

  const toggleSegment = (id: IndustrySegment) => {
    setSelectedSegments((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const toggleState = (stateName: string) => {
    setSelectedStates((prev) =>
      prev.includes(stateName) ? prev.filter((s) => s !== stateName) : [...prev, stateName]
    );
  };

  const toggleOwnership = (id: string) => {
    setSelectedOwnership((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    );
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedSegments(SEGMENT_OPTIONS.map((s) => s.id));
    setSelectedStates(STATE_OPTIONS);
    setSelectedOwnership(OWNERSHIP_OPTIONS.map((o) => o.id));
  };

  const isFiltered =
    searchQuery !== '' ||
    selectedSegments.length !== SEGMENT_OPTIONS.length ||
    selectedStates.length !== STATE_OPTIONS.length ||
    selectedOwnership.length !== OWNERSHIP_OPTIONS.length;

  return (
    <div
      className={`relative h-full flex transition-all duration-300 z-20 shrink-0 ${
        isCollapsed ? 'w-12' : 'w-80 sm:w-96'
      }`}
    >
      {/* Collapse Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-6 z-30 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-full p-1 shadow-lg transition-transform"
        title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Sidebar Content Container */}
      <div className="w-full h-full bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {isCollapsed ? (
          /* Collapsed Icons Column */
          <div className="flex flex-col items-center py-4 gap-4 text-slate-400">
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-2 hover:text-white hover:bg-slate-800 rounded-lg"
              title="Search & Filters"
            >
              <Search size={18} />
            </button>
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-2 hover:text-white hover:bg-slate-800 rounded-lg relative"
              title="Company Directory"
            >
              <Building2 size={18} />
              {isFiltered && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full" />
              )}
            </button>
          </div>
        ) : (
          /* Expanded Sidebar View */
          <>
            {/* Header & Tabs */}
            <div className="p-4 border-b border-slate-800 flex flex-col gap-3 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm text-white">
                  <Cpu className="text-purple-400" size={18} />
                  <span>Ecosystem Directory</span>
                </div>
                <span className="text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-800/50 px-2 py-0.5 rounded-full">
                  {filteredFacilities.length} / {facilities.length}
                </span>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search size={15} className="absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search company, city, capability..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Navigation Tabs */}
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-medium">
                <button
                  onClick={() => setActiveTab('facilities')}
                  className={`flex-1 py-1 flex items-center justify-center gap-1.5 rounded-md transition-all ${
                    activeTab === 'facilities'
                      ? 'bg-slate-800 text-white shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Building2 size={13} />
                  <span>Companies ({filteredFacilities.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('filters')}
                  className={`flex-1 py-1 flex items-center justify-center gap-1.5 rounded-md transition-all relative ${
                    activeTab === 'filters'
                      ? 'bg-slate-800 text-white shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Filter size={13} />
                  <span>Filters</span>
                  {isFiltered && (
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                  )}
                </button>
              </div>
            </div>

            {/* Tab 1: Scrollable Company Directory List */}
            {activeTab === 'facilities' && (
              <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 divide-y divide-slate-800/40">
                {filteredFacilities.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-xs flex flex-col items-center gap-2">
                    <Filter size={24} className="text-slate-600" />
                    <p>No facilities match your active search & filters.</p>
                    <button
                      onClick={resetAllFilters}
                      className="mt-2 text-purple-400 hover:text-purple-300 underline font-medium"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  filteredFacilities.map((item) => {
                    const isSelected = selectedFacility?.id === item.id;
                    const segmentConfig = SEGMENT_OPTIONS.find((s) => s.id === item.segment);

                    return (
                      <div
                        key={item.id}
                        onClick={() => {
                          onFacilitySelect(item);
                          if (onFlyToFacility) onFlyToFacility(item);
                        }}
                        className={`p-2.5 rounded-lg border transition-all cursor-pointer flex flex-col gap-1.5 ${
                          isSelected
                            ? 'bg-purple-950/40 border-purple-600/80 shadow-md ring-1 ring-purple-500/50'
                            : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-100 line-clamp-1">
                            {item.name}
                          </h4>
                          {item.is_nss_champion && (
                            <span className="shrink-0 bg-emerald-950 text-emerald-300 border border-emerald-800/60 text-[9px] font-semibold px-1.5 py-0.5 rounded">
                              NSS
                            </span>
                          )}
                        </div>

                        {item.parent_company && item.parent_company !== item.name && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 line-clamp-1">
                            <Globe size={11} className="shrink-0 text-slate-500" />
                            <span>{item.parent_company}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${segmentConfig?.color || 'bg-slate-500'}`} />
                            <span className="font-medium text-slate-300">
                              {segmentConfig?.label || item.segment}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 text-slate-400">
                            <MapPin size={10} className="text-slate-500" />
                            <span>{item.state}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Tab 2: Granular Filters Control Panel */}
            {activeTab === 'filters' && (
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
                {/* Reset Filters Bar */}
                {isFiltered && (
                  <div className="flex items-center justify-between bg-purple-950/40 border border-purple-800/40 rounded-lg p-2 text-xs">
                    <span className="text-purple-300 font-medium">Filters Applied</span>
                    <button
                      onClick={resetAllFilters}
                      className="text-purple-400 hover:text-purple-200 underline font-semibold text-[11px]"
                    >
                      Reset All
                    </button>
                  </div>
                )}

                {/* 1. Value Chain Segments */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Layers size={13} className="text-purple-400" />
                    Value Chain Segment
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {SEGMENT_OPTIONS.map((seg) => {
                      const checked = selectedSegments.includes(seg.id);
                      return (
                        <button
                          key={seg.id}
                          onClick={() => toggleSegment(seg.id)}
                          className={`flex items-center justify-between p-2 rounded-lg border text-xs transition-all ${
                            checked
                              ? 'bg-slate-800 border-slate-700 text-white'
                              : 'bg-slate-950/40 border-slate-900 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${seg.color} ${!checked && 'opacity-30'}`} />
                            <span>{seg.label}</span>
                          </div>
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                            checked ? 'bg-purple-600 border-purple-500 text-white' : 'border-slate-800 bg-slate-950'
                          }`}>
                            {checked && <Check size={10} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Malaysian State / Region */}
                <div className="flex flex-col gap-2 border-t border-slate-800/80 pt-4">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <MapPin size={13} className="text-blue-400" />
                    State / Region
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STATE_OPTIONS.map((stateName) => {
                      const checked = selectedStates.includes(stateName);
                      return (
                        <button
                          key={stateName}
                          onClick={() => toggleState(stateName)}
                          className={`flex items-center justify-between p-1.5 px-2 rounded-lg border text-[11px] transition-all ${
                            checked
                              ? 'bg-slate-800 border-slate-700 text-slate-200'
                              : 'bg-slate-950/40 border-slate-900 text-slate-600 hover:text-slate-400'
                          }`}
                        >
                          <span className="truncate">{stateName}</span>
                          {checked && <Check size={10} className="text-purple-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Company Ownership Category */}
                <div className="flex flex-col gap-2 border-t border-slate-800/80 pt-4">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Building2 size={13} className="text-emerald-400" />
                    Company Ownership
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {OWNERSHIP_OPTIONS.map((opt) => {
                      const checked = selectedOwnership.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          onClick={() => toggleOwnership(opt.id)}
                          className={`flex items-center justify-between p-2 rounded-lg border text-xs transition-all ${
                            checked
                              ? 'bg-slate-800 border-slate-700 text-white'
                              : 'bg-slate-950/40 border-slate-900 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                            checked ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-slate-800 bg-slate-950'
                          }`}>
                            {checked && <Check size={10} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
