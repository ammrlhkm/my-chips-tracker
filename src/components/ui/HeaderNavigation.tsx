// src/components/ui/HeaderNavigation.tsx
'use client';

import { useState } from 'react';
import MalaysiaFlag from '@/components/ui/MalaysiaFlag';
import { Cpu, ChevronDown, Menu, X, ExternalLink } from 'lucide-react';

export default function HeaderNavigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="w-full flex flex-col shrink-0 bg-white">
      {/* 1. Top Utility Navigation Bar: Clean minimal white top bar */}
      <div className="w-full bg-white border-b border-slate-100 py-1.5 px-4 sm:px-8 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-slate-500 font-normal">
          <MalaysiaFlag className="w-4.5 h-3 rounded-2xs border border-slate-200 shadow-2xs" />
          <span className="truncate text-xs">
            Official Secretariat Portal | National Semiconductor Strategy (NSS) • MITI & CREST
          </span>
        </div>

        {/* Secondary Links using neutral typography */}
        <div className="flex items-center gap-5 text-xs text-slate-500 font-normal ml-auto">
          <a href="#newsroom" className="hover:text-slate-900 transition-colors">Newsroom</a>
          <a href="#events" className="hover:text-slate-900 transition-colors">Events</a>
          <a href="#framework" className="hover:text-slate-900 transition-colors">Framework Docs</a>
          <a href="#contact" className="hover:text-slate-900 transition-colors">Contact Us</a>
        </div>
      </div>

      {/* 2. Main Header & Brand Navigation */}
      <nav className="w-full border-b border-slate-200/80 py-3.5 px-4 sm:px-8 flex items-center justify-between shadow-2xs">
        {/* Left: High-contrast primary branding/logo area with subtle warm corporate orange accents */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-amber-600 text-white flex items-center justify-center shadow-xs font-bold shrink-0">
            <Cpu size={20} />
          </div>
          <div>
            <div className="font-bold text-slate-900 text-base sm:text-lg tracking-tight leading-none flex items-center gap-2">
              <span className="text-slate-900">CREST</span>
              <span className="text-slate-300 font-normal">|</span>
              <span className="text-amber-600 font-semibold text-sm sm:text-base">NSS Secretariat</span>
            </div>
            <div className="text-[10px] font-medium text-slate-500 tracking-wide mt-0.5">
              National Semiconductor Strategy Secretariat Portal
            </div>
          </div>
        </div>

        {/* Center/Right: Top-level navigation menu with expandable dropdown indicators */}
        <div className="hidden lg:flex items-center gap-7 text-xs font-medium text-slate-700">
          <button className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer">
            <span>About Us</span>
            <ChevronDown size={13} className="text-slate-400" />
          </button>

          {/* Highlighted Core Activities in warm corporate amber/orange accent */}
          <a
            href="#core-activities"
            className="flex items-center gap-1 text-amber-600 font-semibold hover:text-amber-700 transition-colors"
          >
            <span>Core Activities</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          </a>

          <a href="#ecosystem-map" className="hover:text-slate-900 transition-colors">
            Ecosystem Mapping
          </a>

          <button className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer">
            <span>NSS Framework</span>
            <ChevronDown size={13} className="text-slate-400" />
          </button>

          <button className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer">
            <span>Impact Stories</span>
            <ChevronDown size={13} className="text-slate-400" />
          </button>
        </div>

        {/* CTA Button */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://www.mida.gov.my"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs shadow-xs transition-colors flex items-center gap-1.5"
          >
            <span>Secretariat Hub</span>
            <ExternalLink size={12} />
          </a>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-50 border-b border-slate-200 p-4 space-y-3 text-xs font-medium text-slate-700 animate-in slide-in-from-top duration-200">
          <a href="#about" className="block py-1.5 hover:text-slate-900">About Us</a>
          <a href="#core-activities" className="block py-1.5 text-amber-600 font-semibold">Core Activities</a>
          <a href="#ecosystem-map" className="block py-1.5 hover:text-slate-900">Ecosystem Mapping</a>
          <a href="#framework" className="block py-1.5 hover:text-slate-900">NSS Framework</a>
          <a href="#impact" className="block py-1.5 hover:text-slate-900">Impact Stories</a>
        </div>
      )}
    </header>
  );
}
