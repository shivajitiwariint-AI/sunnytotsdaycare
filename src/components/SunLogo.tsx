"use client";

import { useLanguage } from "@/lib/i18n";

type SunLogoProps = {
  variant?: "color" | "light";
  className?: string;
};

/**
 * Original "Fable" wordmark — playful multi-colour letters with an orange
 * splash flourish, styled after the classic Fable identity.
 */
export default function SunLogo({ variant = "color", className = "" }: SunLogoProps) {
  const { t } = useLanguage();
  const light = variant === "light";

  const letters = light
    ? ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"]
    : ["#f26522", "#1fa8c9", "#35b24a", "#7b5bc7", "#f26522"];

  return (
    <span className={`inline-flex select-none items-center ${className}`} aria-label={t.logo.aria} role="img">
      <span className="flex flex-col leading-none">
        <span className="flex items-start font-lato text-[1.9rem] font-black tracking-tight sm:text-[2.7rem]" aria-hidden="true">
          {["f", "a", "b", "l", "e"].map((ch, i) => (
            <span key={i} style={{ color: letters[i] }}>
              {ch}
            </span>
          ))}
          {/* splash flourish */}
          <svg viewBox="0 0 64 46" aria-hidden="true" className="ml-1 h-8 w-12 sm:h-11 sm:w-16" fill="none">
            <path d="M6 38c4-9.5 13.5-13.5 24-11" stroke={letters[0]} strokeWidth="4.6" strokeLinecap="round" />
            <path d="M14 43c6.5-6.5 15-8.5 24-6" stroke={letters[0]} strokeWidth="4" strokeLinecap="round" />
            <path d="M26 28c3.5-8.5 11-12.5 21-12" stroke={letters[0]} strokeWidth="4.4" strokeLinecap="round" />
            <circle cx="33" cy="7" r="3" fill={letters[0]} />
            <circle cx="47" cy="4.5" r="2.4" fill={letters[0]} />
            <circle cx="55" cy="12" r="1.8" fill={letters[0]} />
            <circle cx="22" cy="11" r="1.7" fill={letters[0]} />
          </svg>
        </span>
        <span
          className={`mt-1 text-[0.46rem] font-bold uppercase tracking-[0.22em] sm:text-[0.56rem] sm:tracking-[0.32em] ${
            light ? "text-white/80" : "text-ink-soft"
          }`}
        >
          {t.logo.tagline}
        </span>
      </span>
    </span>
  );
}
