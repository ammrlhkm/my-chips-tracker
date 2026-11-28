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
        className="absolute -right-3 top-6 z-30 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-md p-1 shadow-2xs transition-transform"
        title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Flush Clean Editorial Sidebar Container */}
      <div className="w-full h-full bg-white border-r border-slate-200 flex flex-col overflow-hidden text-slate-900 font-sans">
        {isCollapsed ? (
          /* Collapsed Icons Column */
          <div className="flex flex-col items-center py-4 gap-4 text-slate-500">
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-2 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
              title="Search & Directory"
            >
              <Search size={18} />
            </button>
            <button
              onClick={() => setIsCollapsed(false)}
              className="p-2 hover:text-slate-900 hover:bg-slate-100 rounded-md relative transition-colors"
              title="Company Directory"
            >
              <Building2 size={18} />
              {isFiltered && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-amber-600 rounded-full" />
              )}
            </button>
          </div>
        ) : (
          /* Expanded Sidebar View */
          <>
            {/* Header & Search Bar */}
            <div className="p-4 border-b border-slate-200 flex flex-col gap-3 shrink-0 bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
                  <Cpu className="text-amber-600" size={18} />
                  <span>Facility Directory</span>
                </div>
                <span className="text-xs text-slate-500 font-normal">
                  {filteredFacilities.length} of {facilities.length} Listed
                </span>
              </div>

              {/* Rectangular Search Bar with Crisp Border */}
              <div className="relative">
                <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search facility, city, capability..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md pl-9 pr-8 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-600 focus:border-amber-600 transition-colors shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Flat Editorial Navigation Tabs */}
              <div className="flex border-b border-slate-200 mt-1 font-sans">
                <button
                  onClick={() => setActiveTab('facilities')}
                  className={`flex items-center gap-1.5 pb-2 px-3 text-sm font-medium transition-colors cursor-pointer ${
                    activeTab === 'facilities'
                      ? 'border-b-2 border-amber-600 text-amber-700 font-semibold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Building2 size={15} />
                  <span>Facilities ({filteredFacilities.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('filters')}
                  className={`flex items-center gap-1.5 pb-2 px-3 text-sm font-medium transition-colors cursor-pointer relative ${
                    activeTab === 'filters'
                      ? 'border-b-2 border-amber-600 text-amber-700 font-semibold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Filter size={15} />
                  <span>Filters</span>
                  {isFiltered && (
                    <span className="w-1.5 h-1.5 bg-amber-600 rounded-full inline-block ml-0.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Tab 1: Flat List Company Directory with Hairline Dividers */}
            {activeTab === 'facilities' && (
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-white">
                {filteredFacilities.length === 0 ? (
                  <div className="py-12 px-4 text-center text-slate-500 text-xs flex flex-col items-center gap-2">
                    <Filter size={22} className="text-slate-400" />
                    <p>No facilities match your active search & filters.</p>
                    <button
                      onClick={resetAllFilters}
                      className="mt-2 text-amber-600 hover:text-amber-700 underline font-medium"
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
                        className={`py-3 px-4 transition-colors cursor-pointer border-b border-slate-100 ${
                          isSelected
                            ? 'bg-amber-50/50 text-slate-900 border-l-2 border-l-amber-600'
                            : 'hover:bg-slate-50 text-slate-900'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-slate-900 leading-snug">
                            {item.name}
                          </h4>
                          {item.is_nss_champion && (
                            <span className="shrink-0 text-xs text-amber-700 font-medium">
                              NSS Champion
                            </span>
                          )}
                        </div>

                        {item.parent_company && item.parent_company !== item.name && (
                          <div className="text-xs text-slate-500 mt-0.5 truncate">
                            Parent: {item.parent_company}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5 font-normal">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${segmentConfig?.color || 'bg-slate-400'}`} />
                            <span className="text-xs text-slate-600 font-normal">
                              {segmentConfig?.label || item.segment}
                            </span>
                          </div>

                          <div className="text-xs text-slate-500 font-normal">
                            <span>{item.state}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Tab 2: Granular Filters Panel */}
            {activeTab === 'filters' && (
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5 bg-white">
                {isFiltered && (
                  <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-md p-2 text-xs">
                    <span className="text-amber-800 font-medium">Filters Applied</span>
                    <button
                      onClick={resetAllFilters}
                      className="text-amber-700 hover:text-amber-900 underline font-semibold text-[11px]"
                    >
                      Reset All
                    </button>
                  </div>
                )}

                {/* 1. Value Chain Segments */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Layers size={13} className="text-amber-600" />
                    Value Chain Segment
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {SEGMENT_OPTIONS.map((seg) => {
                      const checked = selectedSegments.includes(seg.id);
                      return (
                        <button
                          key={seg.id}
                          onClick={() => toggleSegment(seg.id)}
                          className={`flex items-center justify-between p-2 rounded-md border text-xs transition-colors ${
                            checked
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${seg.color} ${!checked && 'opacity-40'}`} />
                            <span>{seg.label}</span>
                          </div>
                          <div className={`w-4 h-4 rounded-xs border flex items-center justify-center ${
                            checked ? 'bg-amber-600 border-amber-500 text-white' : 'border-slate-300 bg-white'
                          }`}>
                            {checked && <Check size={10} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Malaysian State / Region */}
                <div className="flex flex-col gap-2 border-t border-slate-200 pt-4">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <MapPin size={13} className="text-blue-600" />
                    State / Region
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STATE_OPTIONS.map((stateName) => {
                      const checked = selectedStates.includes(stateName);
                      return (
                        <button
                          key={stateName}
                          onClick={() => toggleState(stateName)}
                          className={`flex items-center justify-between p-1.5 px-2 rounded-md border text-xs transition-colors ${
                            checked
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate">{stateName}</span>
                          {checked && <Check size={10} className="text-amber-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Company Ownership Category */}
                <div className="flex flex-col gap-2 border-t border-slate-200 pt-4">
                  <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <Building2 size={13} className="text-emerald-600" />
                    Company Ownership
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {OWNERSHIP_OPTIONS.map((opt) => {
                      const checked = selectedOwnership.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          onClick={() => toggleOwnership(opt.id)}
                          className={`flex items-center justify-between p-2 rounded-md border text-xs transition-colors ${
                            checked
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <div className={`w-4 h-4 rounded-xs border flex items-center justify-center ${
                            checked ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-slate-300 bg-white'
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
