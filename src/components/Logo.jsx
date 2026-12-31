import React from 'react';

export default function Logo({ size = 'default', showTagline = false, className = '' }) {
  const isSmall = size === 'small';
  const isLarge = size === 'large';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Connected Pages & Thread of Learning (Sutra) Icon */}
      <div className={`relative flex items-center justify-center shrink-0 ${
        isSmall ? 'w-8 h-8' : isLarge ? 'w-12 h-12' : 'w-10 h-10'
      }`}>
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
        >
          {/* Back Paper Sheet */}
          <rect
            x="14"
            y="6"
            width="26"
            height="34"
            rx="2.5"
            fill="#DFE6D9"
            stroke="#315447"
            strokeWidth="1.5"
            transform="rotate(6 27 23)"
          />
          {/* Middle Paper Sheet */}
          <rect
            x="10"
            y="7"
            width="26"
            height="34"
            rx="2.5"
            fill="#FAF7F2"
            stroke="#29332F"
            strokeWidth="1.5"
            transform="rotate(-2 23 24)"
          />
          {/* Front Paper Sheet with editorial text lines */}
          <rect
            x="8"
            y="9"
            width="26"
            height="33"
            rx="2"
            fill="#F5F0E6"
            stroke="#29332F"
            strokeWidth="1.75"
          />
          {/* Ruled lines on front paper */}
          <line x1="13" y1="17" x2="27" y2="17" stroke="#29332F" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          <line x1="13" y1="23" x2="29" y2="23" stroke="#29332F" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          <line x1="13" y1="29" x2="22" y2="29" stroke="#29332F" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />

          {/* The "Sutra" — The crimson/terracotta woven thread of connected knowledge */}
          <path
            d="M20 4C20 4 23 8 23 15C23 22 25 28 25 44"
            stroke="#BE684D"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Woven stitch knot / needle eye marker */}
          <circle cx="23" cy="15" r="2.5" fill="#FAF7F2" stroke="#BE684D" strokeWidth="1.5" />
          <circle cx="24.5" cy="36" r="2" fill="#D5A64E" />
        </svg>
      </div>

      {/* Typography Wordmark */}
      <div className="flex flex-col">
        <div className="flex items-baseline tracking-tight">
          <span className={`font-serif font-bold text-forest tracking-tight ${
            isSmall ? 'text-lg' : isLarge ? 'text-3xl' : 'text-2xl'
          }`}>
            Exam
          </span>
          <span className={`font-serif italic font-normal text-ink ml-0.5 relative ${
            isSmall ? 'text-lg' : isLarge ? 'text-3xl' : 'text-2xl'
          }`}>
            Sutra
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-terracotta ml-0.5 align-baseline animate-pulse"></span>
          </span>
        </div>
        {showTagline && (
          <span className="text-[11px] font-sans font-medium text-ink-muted uppercase tracking-widest mt-0.5">
            Past papers · Clear priorities · Better preparation
          </span>
        )}
      </div>
    </div>
  );
}

