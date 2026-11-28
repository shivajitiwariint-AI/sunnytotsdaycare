"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, ChevronLeft, ChevronRight, Heart, ShieldCheck, Star, Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const SLIDE_MS = 7000;

/** Hand-drawn flourishes that frame the headline, Sunrise-style. */
const DOODLES = [
  "M12 42c-9-7-10-20 1-24 7-2 11 3 12 8 1-5 5-10 12-8 11 4 10 17 1 24l-13 8-13-8z",
  "M8 8h40M12 22h32M16 36h24M20 50h16",
  "M6 34L34 6l28 28M14 30v26h40V30",
];

export default function Hero() {
  const { t, site } = useLanguage();
  const slides = t.hero.slides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => go(1), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [go, paused, index]);

  // pause the reel when the tab is hidden so it doesn't drift out of sync
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    if (Math.abs(delta) > 48) go(delta < 0 ? 1 : -1);
    touchX.current = null;
  };

  const slide = slides[index];
  const slideNo = String(index + 1).padStart(2, "0");
  const totalNo = String(slides.length).padStart(2, "0");

  return (
    <section
      className="relative isolate overflow-hidden bg-night"
      aria-roledescription="carousel"
      aria-label={t.hero.exploreCta}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── photographs + ken-burns ─────────────────────────── */}
      <div className="absolute inset-0">
        {slides.map((s, i) => (
          <div
            key={s.image + i}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={s.image}
              alt={s.alt}
              fill
              loading={i === 0 ? "eager" : undefined}
              sizes="100vw"
              className={`object-cover object-center ${i === index ? "hero-ken-burns" : "scale-105"}`}
            />
          </div>
        ))}
      </div>

      {/* cinematic wash for legible type */}
      <div aria-hidden="true" className="absolute inset-0 bg-night/30" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 75% at 50% 42%, rgba(46,42,38,0.08) 0%, rgba(46,42,38,0.62) 100%)",
        }}
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-night/80 to-transparent" />

      {/* dashed storybook frame + doodles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-3 hidden border border-dashed border-white/25 sm:inset-5 md:block" />
      {DOODLES.map((d, i) => (
        <svg
          key={i}
          viewBox="0 0 68 62"
          aria-hidden="true"
          className="pointer-events-none absolute hidden text-white/35 lg:block"
          style={{ left: `${5 + i * 3}%`, top: `${24 + i * 26}%`, width: 62 }}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={d} />
        </svg>
      ))}

      {/* ── side arrows (desktop) ───────────────────────────── */}
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label={t.hero.prevSlide}
        className="absolute left-4 top-1/2 z-20 hidden h-14 w-14 -translate-y-1/2 items-center justify-center border-2 border-white/60 text-white transition-all hover:border-tang hover:bg-tang hover:text-white xl:flex"
      >
        <ChevronLeft size={28} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label={t.hero.nextSlide}
        className="absolute right-4 top-1/2 z-20 hidden h-14 w-14 -translate-y-1/2 items-center justify-center border-2 border-white/60 text-white transition-all hover:border-tang hover:bg-tang hover:text-white xl:flex"
      >
        <ChevronRight size={28} strokeWidth={2.2} />
      </button>

      {/* ── centered copy ───────────────────────────────────── */}
      <div className="relative z-10 mx-auto flex min-h-[600px] max-w-5xl flex-col items-center justify-center px-5 pb-32 pt-20 text-center sm:min-h-[660px] lg:min-h-[720px]">
        <div key={index} className="animate-hero-in flex w-full flex-col items-center">
          <p className="flex flex-wrap items-center justify-center gap-3">
            <span className="h-px w-8 bg-sun sm:w-12" aria-hidden="true" />
            <span className="font-handlee text-2xl leading-none text-sun drop-shadow sm:text-3xl">
              {slide.kicker}
            </span>
            <span className="h-px w-8 bg-sun sm:w-12" aria-hidden="true" />
          </p>

          <h1 className="mt-5 font-lato font-black uppercase leading-[0.95] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
            <span className="block text-[2.3rem] sm:text-6xl lg:text-[4.6rem]">{slide.lineOne}</span>
            <span className="mt-1 block text-[2.05rem] font-light normal-case italic text-sun sm:text-5xl lg:text-[3.9rem]">
              {slide.accent}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            {slide.sub}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href={slide.href}
              className="group inline-flex items-center gap-3 bg-tang px-7 py-4 font-lato text-sm font-black uppercase tracking-[0.14em] text-white shadow-xl shadow-night/40 transition-all hover:-translate-y-0.5 hover:bg-tang-dark sm:px-9"
            >
              {slide.cta}
              <ArrowRight size={18} strokeWidth={2.7} className="transition-transform group-hover:translate-x-1.5" />
            </Link>
            <Link
              href="/classes"
              className="inline-flex items-center gap-2 border-2 border-white/70 px-6 py-3.5 font-lato text-sm font-black uppercase tracking-[0.14em] text-white transition-all hover:border-white hover:bg-white hover:text-night sm:px-7"
            >
              {t.hero.exploreCta}
            </Link>
          </div>

          {/* trust chips */}
          <ul className="mt-9 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {[
              { Icon: Star, label: t.hero.reviewsLine },
              { Icon: Users, label: t.hero.ratioTop },
              { Icon: ShieldCheck, label: t.hero.trustLine },
            ].map(({ Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 border border-white/25 bg-white/10 px-3.5 py-2 text-[11px] font-bold tracking-wide text-white backdrop-blur-sm sm:text-xs"
              >
                <Icon size={14} className="text-sun" strokeWidth={2.4} />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* fable's floating badge */}
      <div className="absolute right-5 top-6 z-20 hidden rotate-3 items-center gap-2 bg-sun px-4 py-2.5 text-night shadow-lg lg:flex xl:right-8">
        <Heart size={16} className="fill-berry text-berry" />
        <span className="font-handlee text-lg leading-none">Est. {site.established}</span>
      </div>

      {/* ── bottom control bar: counter · rectangle progress ── */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="relative mx-auto flex max-w-6xl items-end justify-center px-4 pb-6 sm:px-6 sm:pb-8">
          <p className="absolute bottom-8 left-6 hidden items-baseline gap-2 font-lato text-white/80 sm:flex" aria-hidden="true">
            <span className="text-2xl font-black text-white">{slideNo}</span>
            <span className="text-[11px] font-bold tracking-[0.2em]">/ {totalNo}</span>
          </p>

          <div
            role="tablist"
            aria-label={t.hero.goToSlide}
            className="flex w-full items-center justify-center gap-2.5 sm:w-auto"
          >
            {slides.map((s, i) => {
              const active = i === index;
              return (
                <button
                  key={s.image + i}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`${t.hero.goToSlide} ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`group relative h-8 overflow-hidden border-2 transition-all duration-300 ${
                    active
                      ? "w-20 border-sun sm:w-24"
                      : "w-10 border-white/50 hover:border-white sm:w-12"
                  }`}
                >
                  <span className="absolute inset-0 bg-white/10" aria-hidden="true" />
                  {active && (
                    <span
                      key={`${index}-${i}`}
                      className="hero-progress absolute inset-0 bg-sun"
                      style={{ animationPlayState: paused ? "paused" : "running" }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
