"use client";

import Link from "next/link";
import { ArrowRight, Baby, Star, Palette, Rocket, Users } from "lucide-react";
import { CLASSES, type ClassGroup } from "@/data/site";
import { tuitionFor } from "@/data/settings";
import { formatInr } from "@/data/products";
import { useLanguage } from "@/lib/i18n";

const CLASS_ICONS: Record<string, typeof Baby> = {
  "little-lambs": Baby,
  "shining-stars": Star,
  "rainbow-artists": Palette,
  "little-explorers": Rocket,
};

function ClassCard({ cls, index }: { cls: ClassGroup; index: number }) {
  const { t, site } = useLanguage();
  const localized = t.classDetails[index];
  const Icon = CLASS_ICONS[cls.id] ?? Baby;
  const pct = Math.round((cls.enrolled / cls.capacity) * 100);
  const tuition = tuitionFor(site, cls.id, cls.tuitionInr);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-tang/10">
      {/* colored header band */}
      <div className={`relative flex h-32 items-end justify-between overflow-hidden px-5 pb-4 ${cls.bar}`}>
        <div className="absolute inset-0 bg-crayon-stripes opacity-60" aria-hidden="true" />
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/85">Ages {localized.ages}</p>
          <h3 className="mt-0.5 font-lato text-2xl font-black leading-none text-white drop-shadow-sm">{localized.name}</h3>
        </div>
        <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white/25 text-white backdrop-blur-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
          <Icon size={32} strokeWidth={1.8} />
        </span>
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col gap-4 p-5">
        <p className="text-sm leading-relaxed text-ink-soft">{localized.blurb}</p>

        <dl className="grid grid-cols-2 gap-2 text-center text-[11px] font-bold text-ink-soft">
          <div className={`rounded-2xl px-2 py-2 ${cls.soft}`}>
            <dt className="uppercase tracking-wider opacity-70">{t.classCard.ratio}</dt>
            <dd className={`mt-0.5 font-lato text-base font-black ${cls.text}`}>{cls.ratio}</dd>
          </div>
          <div className={`rounded-2xl px-2 py-2 ${cls.soft}`}>
            <dt className="uppercase tracking-wider opacity-70">{t.classCard.tuition}</dt>
            <dd className={`mt-0.5 whitespace-nowrap font-lato text-base font-black ${cls.text}`}>
              {formatInr(tuition)}<span className="text-[10px] font-bold">{t.classCard.tuitionUnit}</span>
            </dd>
          </div>
        </dl>

        {/* capacity */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-ink-soft">
            <span className="flex items-center gap-1"><Users size={12} /> {t.classCard.enrolled}</span>
            <span>{cls.enrolled} / {cls.capacity}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10">
            <div className={`h-full rounded-full ${cls.dot} transition-all duration-700`} style={{ width: `${pct}%` }} />
          </div>
        </div>

        <Link
          href={`/classes#${cls.id}`}
          className={`mt-auto inline-flex items-center gap-1.5 font-lato text-xs font-black uppercase tracking-widest ${cls.text} transition-all hover:gap-3`}
        >
          {t.classCard.classDetails} <ArrowRight size={15} strokeWidth={2.6} />
        </Link>
      </div>
    </article>
  );
}

export default function ClassesGrid({ limit }: { limit?: number }) {
  const classes = CLASSES.slice(0, limit ?? CLASSES.length);
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {classes.map((cls, i) => (
        <ClassCard key={cls.id} cls={cls} index={i} />
      ))}
    </div>
  );
}
