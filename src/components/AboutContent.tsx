"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Heart, Sprout, Users, Quote } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import { TEAM, STATS } from "@/data/site";
import { useLanguage } from "@/lib/i18n";

const VALUE_ICONS = [Sparkles, Heart, Sprout, Users];
const VALUE_CHIPS = [
  "bg-sun-soft text-yellow-700",
  "bg-berry-soft text-berry-dark",
  "bg-leaf-soft text-leaf-dark",
  "bg-sky-soft text-sky-dark",
];

export default function AboutContent() {
  const { t, site } = useLanguage();

  return (
    <>
      <PageHeader kicker={t.about.kicker} title={t.about.title} crumb={t.about.crumb} />

      {/* story */}
      <section className="bg-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto w-full max-w-lg">
            <div aria-hidden="true" className="absolute -right-5 -top-5 h-24 w-24 rounded-full border-[14px] border-sky-soft" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border-8 border-cream shadow-2xl">
              <Image
                src="/images/classroom.jpg"
                alt="Morning story circle in a Sunrise classroom"
                fill
                sizes="(max-width: 1024px) 90vw, 520px"
                className="object-cover"
              />
            </div>
            <span className="absolute -bottom-4 left-6 rounded-2xl bg-tang px-5 py-2 font-handlee text-xl text-white shadow-lg">
              Est. {site.established}
            </span>
          </div>

          <div>
            <SectionHeader align="left" kicker={t.about.storyKicker} title={t.about.storyTitle} />
            <div className="mt-5 space-y-4 leading-relaxed text-ink-soft">
              {t.about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <blockquote className="mt-6 flex gap-3 rounded-2xl bg-cream p-5 text-sm italic text-ink ring-1 ring-ink/5">
              <Quote size={26} className="shrink-0 text-tang" />
              {t.about.quote}
            </blockquote>
          </div>
        </div>

        {/* stats */}
        <div className="border-y-4 border-night/90 bg-sun">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-night/10 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div key={i} className="px-4 py-6 text-center">
                <p className="font-lato text-3xl font-black text-night sm:text-4xl">{s.value}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-night/70 sm:text-[11px]">{t.stats.labels[i]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* values */}
      <section className="bg-cream bg-dot-grid py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader kicker={t.about.valuesKicker} title={t.about.valuesTitle} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.about.values.map(({ title, desc }, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <div key={title} className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${VALUE_CHIPS[i]}`}>
                    <Icon size={28} strokeWidth={1.9} />
                  </span>
                  <h3 className="mt-4 font-lato font-black text-ink">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* teachers */}
      <section className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.about.teamKicker}
            title={t.about.teamTitle}
            sub={t.about.teamSub}
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, i) => (
              <figure key={member.name} className="flex flex-col items-center rounded-3xl bg-cream p-6 text-center ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                <span className={`flex h-24 w-24 items-center justify-center rounded-full font-lato text-2xl font-black text-white ring-8 ring-white ${member.color}`}>
                  {member.initials}
                </span>
                <figcaption className="mt-4">
                  <p className="font-lato font-black text-ink">{member.name}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-tang-dark">{t.team[i].role}</p>
                  <p className="mt-2 font-handlee text-base leading-snug text-ink-soft">{t.team[i].note}</p>
                  <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-ink/40">{member.years}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/contact" className="group inline-flex items-center gap-2 rounded-full bg-tang px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark">
              {t.about.teamCta}
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
