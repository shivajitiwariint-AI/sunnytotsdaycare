"use client";

import { useEffect, useState } from "react";
import { Quote, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { TESTIMONIAL_META } from "@/data/site";
import { useLanguage } from "@/lib/i18n";

/** Auto-advancing parent testimonial carousel. */
export default function Testimonials() {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = TESTIMONIAL_META.length;

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % total), 6500);
    return () => window.clearInterval(id);
  }, [paused, total]);

  const item = t.testimonials.items[index];
  const meta = TESTIMONIAL_META[index];

  return (
    <div
      className="relative mx-auto max-w-4xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        key={index}
        className="animate-hero-in rounded-[2.5rem] bg-white px-8 py-10 text-center shadow-xl ring-1 ring-ink/5 sm:px-16 sm:py-12"
      >
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-tang-soft text-tang">
          <Quote size={32} strokeWidth={2} className="fill-tang" />
        </span>

        <div className="mt-5 flex items-center justify-center gap-1" aria-hidden="true">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={20} className="fill-sun text-sun" />
          ))}
        </div>

        <blockquote className="mt-5 font-lato text-lg font-bold leading-snug text-ink sm:text-2xl">
          “{item.quote}”
        </blockquote>

        <div className="mt-6 flex items-center justify-center gap-3">
          <span className={`flex h-14 w-14 items-center justify-center rounded-full text-sm font-black text-white ring-4 ring-cream ${meta.color}`}>
            {meta.initials}
          </span>
          <span className="text-left">
            <span className="block font-lato font-black text-ink">{item.name}</span>
            <span className="block text-xs font-semibold uppercase tracking-wider text-ink-soft">{item.role}</span>
          </span>
        </div>
      </div>

      {/* controls */}
      <button
        type="button"
        aria-label={t.testimonials.prev}
        onClick={() => setIndex((i) => (i - 1 + total) % total)}
        className="absolute -left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lg ring-1 ring-ink/10 transition-all hover:bg-tang hover:text-white sm:-left-6"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        type="button"
        aria-label={t.testimonials.next}
        onClick={() => setIndex((i) => (i + 1) % total)}
        className="absolute -right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lg ring-1 ring-ink/10 transition-all hover:bg-tang hover:text-white sm:-right-6"
      >
        <ChevronRight size={24} />
      </button>

      <div className="mt-6 flex items-center justify-center gap-2">
        {t.testimonials.items.map((entry, i) => (
          <button
            key={entry.name}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={entry.name}
            aria-current={i === index}
            className={`h-2.5 rounded-full transition-all duration-300 ${i === index ? "w-7 bg-tang" : "w-2.5 bg-ink/15 hover:bg-tang/60"}`}
          />
        ))}
      </div>
    </div>
  );
}
