"use client";

import { Navigation } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

/**
 * Self-contained illustrated map (no external embeds) —
 * a hand-drawn style SVG so the panel renders identically everywhere.
 */
export default function MapCard() {
  const { t, site } = useLanguage();
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(site.address)}`;

  return (
    <div className="overflow-hidden rounded-3xl bg-cream shadow-md ring-1 ring-ink/10">
      <svg viewBox="0 0 420 260" role="img" aria-label={t.contact.mapAria} className="block w-full">
        {/* base */}
        <rect width="420" height="260" fill="#f8eedd" />

        {/* park block */}
        <rect x="268" y="24" width="128" height="108" rx="14" fill="#d8eec2" />
        <circle cx="302" cy="70" r="14" fill="#8cc63f" />
        <rect x="299.5" y="80" width="5" height="10" fill="#7a5230" />
        <circle cx="340" cy="56" r="11" fill="#6aa52a" />
        <rect x="337.5" y="64" width="5" height="9" fill="#7a5230" />
        <circle cx="362" cy="92" r="12" fill="#8cc63f" />
        <rect x="359.5" y="101" width="5" height="9" fill="#7a5230" />
        <text x="332" y="122" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4d6b1f" fontFamily="Lato, sans-serif">{t.contact.parkName}</text>

        {/* houses row */}
        {[
          [24, 128, "#fbdde9", "#e94f8e"],
          [78, 132, "#dcf2fc", "#29abe2"],
          [132, 128, "#f0e2f7", "#9b5bb5"],
        ].map(([x, y, wall, roof], i) => (
          <g key={i}>
            <rect x={Number(x)} y={Number(y)} width="38" height="30" rx="3" fill={String(wall)} />
            <path d={`M ${Number(x) - 4} ${Number(y)} L ${Number(x) + 19} ${Number(y) - 14} L ${Number(x) + 42} ${Number(y)} Z`} fill={String(roof)} />
            <rect x={Number(x) + 14} y={Number(y) + 12} width="9" height="18" fill="#7a5230" />
          </g>
        ))}

        {/* roads */}
        <rect x="0" y="176" width="420" height="34" fill="#ffffff" />
        <line x1="0" y1="193" x2="420" y2="193" stroke="#e8ddc9" strokeWidth="3" strokeDasharray="14 10" />
        <rect x="206" y="0" width="30" height="176" fill="#ffffff" />
        <line x1="221" y1="0" x2="221" y2="176" stroke="#e8ddc9" strokeWidth="3" strokeDasharray="14 10" />

        {/* fable building */}
        <g>
          <rect x="232" y="120" width="86" height="58" rx="6" fill="#f5821f" />
          <rect x="232" y="120" width="86" height="14" rx="6" fill="#dd6a0c" />
          <path d="M226 122 L275 92 L324 122 Z" fill="#ffc20e" stroke="#f5821f" strokeWidth="3" strokeLinejoin="round" />
          <rect x="262" y="148" width="24" height="30" rx="2" fill="#ffffff" />
          <circle cx="275" cy="105" r="6.5" fill="#fffdf7" />
          <circle cx="272.8" cy="104.2" r="0.9" fill="#3f3a33" />
          <circle cx="277.2" cy="104.2" r="0.9" fill="#3f3a33" />
          <path d="M272.6 108.4c1.5 1.6 3.3 1.6 4.8 0" stroke="#3f3a33" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          <text x="275" y="141" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffffff" fontFamily="Lato, sans-serif" letterSpacing="1">SUNRISE</text>
        </g>

        {/* pin */}
        <g transform="translate(275 66)">
          <path d="M0 -22c-9.4 0-16 6.8-16 15.4C-16 4 0 16 0 16s16-12 16-22.6C16-15.2 9.4-22 0-22Z" fill="#e94f8e" stroke="#ffffff" strokeWidth="2.5" />
          <circle r="6" cy="-7" fill="#ffffff" />
        </g>

        {/* street label */}
        <text x="8" y="200" fontSize="9" fontWeight="800" fill="#b7a98f" fontFamily="Lato, sans-serif" letterSpacing="2">{t.contact.streetName}</text>
      </svg>

      <a
        href={mapsUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 border-t border-ink/10 bg-white px-6 py-4 font-lato text-xs font-black uppercase tracking-widest text-tang-dark transition-colors hover:bg-tang-soft"
      >
        <Navigation size={15} /> {t.contact.directions} — {site.address.split(",")[0]}
      </a>
    </div>
  );
}
