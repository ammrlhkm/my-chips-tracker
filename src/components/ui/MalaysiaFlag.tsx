// src/components/ui/MalaysiaFlag.tsx
'use client';

export default function MalaysiaFlag({ className = "w-6 h-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 28 14"
      className={`inline-block rounded-xs shadow-2xs border border-slate-200 shrink-0 ${className}`}
      aria-label="Malaysia Flag"
    >
      {/* 14 Alternating Red and White Stripes */}
      <rect width="28" height="14" fill="#CC0000" />
      <rect y="1" width="28" height="1" fill="#FFFFFF" />
      <rect y="3" width="28" height="1" fill="#FFFFFF" />
      <rect y="5" width="28" height="1" fill="#FFFFFF" />
      <rect y="7" width="28" height="1" fill="#FFFFFF" />
      <rect y="9" width="28" height="1" fill="#FFFFFF" />
      <rect y="11" width="28" height="1" fill="#FFFFFF" />
      <rect y="13" width="28" height="1" fill="#FFFFFF" />
      {/* Blue Canton */}
      <rect width="14" height="8" fill="#000066" />
      {/* Crescent Moon */}
      <circle cx="5.5" cy="4" r="2.8" fill="#FFCC00" />
      <circle cx="6.2" cy="4" r="2.4" fill="#000066" />
      {/* 14-Pointed Yellow Star */}
      <polygon
        points="9,4 9.4,3.2 9.2,2.3 10.1,2.7 10.7,2 10.8,2.9 11.7,3.1 11,3.7 11.4,4.6 10.5,4.3 9.9,5 9.8,4.1 8.9,3.9 9.6,3.3"
        fill="#FFCC00"
      />
    </svg>
  );
}
