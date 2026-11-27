"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, ZoomIn, Camera } from "lucide-react";
import { GALLERY } from "@/data/site";
import { useLanguage } from "@/lib/i18n";

/** Photo gallery with lightbox, keyboard navigation and captions. */
export default function Gallery() {
  const { t } = useLanguage();
  const [active, setActive] = useState<number | null>(null);
  const captions = t.gallery.captions;

  const step = useCallback(
    (dir: 1 | -1) => {
      setActive((cur) => (cur === null ? cur : (cur + dir + GALLERY.length) % GALLERY.length));
    },
    [],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active, step]);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {GALLERY.map((item, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`${t.gallery.openPhoto}: ${captions[i]}`}
            className={`group relative overflow-hidden rounded-2xl ring-1 ring-ink/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tang ${
              item.tall ? "row-span-2 aspect-[3/5] sm:aspect-auto" : "aspect-[4/3]"
            }`}
          >
            <Image
              src={item.src}
              alt={captions[i]}
              fill
              sizes="(max-width: 640px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-night/0 p-3 text-center transition-colors duration-300 group-hover:bg-night/55">
              <Camera size={22} className="text-white opacity-0 transition-all duration-300 group-hover:opacity-100" />
              <span className="text-[11px] font-bold leading-snug text-white opacity-0 transition-all duration-300 group-hover:opacity-100">
                {captions[i]}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* lightbox */}
      {active !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={captions[active]}
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/85 p-4 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label={t.gallery.close}
            className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-tang"
          >
            <X size={26} />
          </button>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); step(-1); }}
            aria-label={t.gallery.prev}
            className="absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-tang sm:left-6"
          >
            <ChevronLeft size={30} />
          </button>

          <figure className="relative max-h-[82vh] w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element -- lightbox shows original file */}
            <img
              src={GALLERY[active].src}
              alt={captions[active]}
              className="max-h-[74vh] w-full rounded-2xl object-contain"
            />
            <figcaption className="mt-3 flex items-center justify-center gap-2 text-center font-handlee text-lg text-sun">
              <ZoomIn size={16} className="text-white/60" /> {captions[active]}
            </figcaption>
          </figure>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); step(1); }}
            aria-label={t.gallery.next}
            className="absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-tang sm:right-6"
          >
            <ChevronRight size={30} />
          </button>
        </div>
      )}
    </>
  );
}
