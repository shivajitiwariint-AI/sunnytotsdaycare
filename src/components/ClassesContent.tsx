"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Baby, Star, Palette, Rocket, Users, UserRound, Wallet } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import FaqAccordion from "@/components/FaqAccordion";
import { CLASSES } from "@/data/site";
import { tuitionFor } from "@/data/settings";
import { formatInr } from "@/data/products";
import { useLanguage } from "@/lib/i18n";

const CLASS_ICONS: Record<string, typeof Baby> = {
  "little-lambs": Baby,
  "shining-stars": Star,
  "rainbow-artists": Palette,
  "little-explorers": Rocket,
};

export default function ClassesContent() {
  const { t, site } = useLanguage();

  return (
    <>
      <PageHeader kicker={t.classPage.kicker} title={t.classPage.title} crumb={t.classPage.crumb} />

      {/* class detail panels */}
      <section className="bg-paper">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-16 sm:px-6">
          {CLASSES.map((cls, i) => {
            const Icon = CLASS_ICONS[cls.id] ?? Baby;
            const localized = t.classDetails[i];
            const pct = Math.round((cls.enrolled / cls.capacity) * 100);
            const tuitionInr = tuitionFor(site, cls.id, cls.tuitionInr);
            const flip = i % 2 === 1;
            return (
              <article
                key={cls.id}
                id={cls.id}
                className="grid scroll-mt-28 overflow-hidden rounded-[2rem] bg-white shadow-md ring-1 ring-ink/5 lg:grid-cols-2"
              >
                {/* image side */}
                <div className={`relative min-h-64 lg:min-h-96 ${flip ? "lg:order-2" : ""}`}>
                  <Image
                    src={cls.image}
                    alt={`${localized.name} class at Fable Kindergarten`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  <span className={`absolute left-5 top-5 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg ${cls.bar}`}>
                    <Icon size={30} strokeWidth={1.8} />
                  </span>
                </div>

                {/* copy side */}
                <div className="flex flex-col gap-5 p-6 sm:p-8">
                  <div>
                    <p className={`text-[10px] font-black uppercase tracking-[0.25em] ${cls.text}`}>{t.classPage.ages} {localized.ages}</p>
                    <h2 className="mt-1 font-lato text-3xl font-black tracking-tight text-ink">{localized.name}</h2>
                    <p className="mt-2 leading-relaxed text-ink-soft">{localized.blurb}</p>
                  </div>

                  <ul className="space-y-2">
                    {localized.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm font-semibold text-ink">
                        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-leaf" />
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto grid grid-cols-3 gap-3 text-center">
                    <div className={`rounded-2xl px-3 py-3 ${cls.soft}`}>
                      <UserRound size={17} className={`mx-auto ${cls.text}`} />
                      <p className={`mt-1 font-lato text-lg font-black ${cls.text}`}>{cls.ratio}</p>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-ink-soft">{t.classPage.teacherRatio}</p>
                    </div>
                    <div className={`rounded-2xl px-3 py-3 ${cls.soft}`}>
                      <Wallet size={17} className={`mx-auto ${cls.text}`} />
                      <p className={`mt-1 whitespace-nowrap font-lato text-lg font-black ${cls.text}`}>
                        {formatInr(tuitionInr)}
                        <span className="text-[10px] font-bold">{t.classCard.tuitionUnit}</span>
                      </p>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-ink-soft">{t.classPage.fullDayTuition}</p>
                    </div>
                    <div className={`rounded-2xl px-3 py-3 ${cls.soft}`}>
                      <Users size={17} className={`mx-auto ${cls.text}`} />
                      <p className={`mt-1 font-lato text-lg font-black ${cls.text}`}>{cls.enrolled}/{cls.capacity}</p>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-ink-soft">{t.classPage.spotsFilled}</p>
                    </div>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                    <div className={`h-full rounded-full ${cls.dot}`} style={{ width: `${pct}%` }} />
                  </div>

                  <Link
                    href="/contact"
                    className={`group inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 font-lato text-xs font-black uppercase tracking-widest text-white transition-all hover:gap-4 ${cls.bar}`}
                  >
                    {t.classPage.applyFor.replace("{name}", localized.name)} <ArrowRight size={15} strokeWidth={2.6} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-28 bg-cream bg-dot-grid py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.classPage.faqKicker}
            title={t.classPage.faqTitle}
            sub={t.classPage.faqSub}
          />
          <div className="mt-10">
            <FaqAccordion />
          </div>
        </div>
      </section>
    </>
  );
}
