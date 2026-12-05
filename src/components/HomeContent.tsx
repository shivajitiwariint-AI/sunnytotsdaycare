"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, ShieldCheck, GraduationCap, Apple, Blocks,
  HeartHandshake, Bus, Phone, Tag, IndianRupee, Shirt, Star, MapPin, Sun,
} from "lucide-react";
import Hero from "@/components/Hero";
import SectionHeader from "@/components/SectionHeader";
import ClassesGrid from "@/components/ClassesGrid";
import FeesTable from "@/components/FeesTable";
import DailySchedule from "@/components/DailySchedule";
import Gallery from "@/components/Gallery";
import Testimonials from "@/components/Testimonials";
import Newsletter from "@/components/Newsletter";
import PostCard from "@/components/PostCard";
import { STATS } from "@/data/site";
import type { BlogPost } from "@/lib/blog";
import { telHref } from "@/data/settings";
import { formatInr } from "@/data/products";
import { useLanguage } from "@/lib/i18n";

const FEATURE_ICONS = [ShieldCheck, GraduationCap, Apple, Blocks, HeartHandshake, Bus];
const FEATURE_CHIPS = [
  "bg-tang-soft text-tang-dark",
  "bg-sky-soft text-sky-dark",
  "bg-leaf-soft text-leaf-dark",
  "bg-sun-soft text-yellow-700",
  "bg-berry-soft text-berry-dark",
  "bg-grape-soft text-grape-dark",
];

export default function HomeContent({ posts }: { posts: BlogPost[] }) {
  const { lang, t, site } = useLanguage();

  return (
    <>
      <Hero />

      {/* ── WELCOME ─────────────────────────────────────────── */}
      <section className="bg-paper">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto w-full max-w-md">
            <div aria-hidden="true" className="absolute -left-6 -top-6 h-28 w-28 rounded-full border-[14px] border-sun-soft" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] border-8 border-cream shadow-2xl">
              <Image
                src="/images/founder-jyoti.png"
                alt="Jyoti Chaudhari, Sunrise's founder and principal"
                fill
                sizes="(max-width: 1024px) 90vw, 400px"
                className="object-cover object-top"
              />
            </div>
            <div className="absolute -right-3 bottom-16 flex animate-float items-center gap-2 rounded-2xl bg-white px-4 py-2 shadow-xl ring-1 ring-ink/5">
              <span className="font-handlee text-lg leading-none text-tang">Est. {site.established}</span>
            </div>
          </div>

          <div>
            <SectionHeader
              align="left"
              kicker={t.welcome.kicker}
              title={t.welcome.title}
            />
            <p className="mt-5 leading-relaxed text-ink-soft">{t.welcome.body}</p>
            <ul className="mt-6 space-y-3">
              {t.welcome.checklist.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm font-semibold text-ink">
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-leaf" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link
                href="/about"
                className="group inline-flex items-center gap-2 rounded-full border-2 border-night px-6 py-3 font-lato text-sm font-black uppercase tracking-wide text-night transition-all hover:bg-night hover:text-sun"
              >
                {t.welcome.moreAbout}
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <p className="font-handlee text-2xl leading-none text-ink-soft">
                — Jyoti Chaudhari,<br />
                <span className="text-base text-tang">{t.welcome.signatureRole}</span>
              </p>
            </div>
          </div>
        </div>

        {/* stats band */}
        <div className="border-y-4 border-night/90 bg-tang">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-white/25 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div key={i} className="px-4 py-6 text-center text-white">
                <p className="font-lato text-3xl font-black drop-shadow-sm sm:text-4xl">{s.value}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 sm:text-[11px]">{t.stats.labels[i]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── THE FABLE PROMISE · brand manifesto ──────────────── */}
      <section className="relative overflow-hidden bg-night text-cream">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-72 overflow-hidden sm:min-h-96">
            <Image
              src="/images/park.jpg"
              alt={lang === "hi" ? "सनराइज़ के धूप भरे बगीचे में हँसते-खेलते बच्चे" : "Children laughing and playing together in Sunrise's sunlit garden"}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="scale-105 object-cover object-center"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-night/5 via-night/25 to-night" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-night/10 lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-night" />
            <p className="absolute left-5 top-5 rotate-[-2deg] bg-sun px-4 py-2 font-lato text-[10px] font-black uppercase tracking-[0.25em] text-night shadow-lg">
              {site.established}
            </p>
          </div>

          <div className="relative flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-16">
            <svg aria-hidden="true" viewBox="0 0 120 40" className="absolute right-8 top-8 h-10 w-28 text-sun/40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M4 26c12-14 18 6 26-8s16 12 22-6 14 16 22 2 16 6 30-8" />
            </svg>
            <p className="mt-4 font-handlee text-lg text-cream/70">{t.slogan.promise}</p>
            <p className="mt-1 font-handlee text-2xl text-sun">{t.slogan.kicker}</p>
            <p className="mt-4 font-lato font-black uppercase leading-[0.95] tracking-tight text-white">
              <span className="block text-5xl sm:text-6xl lg:text-[4.25rem]">{t.slogan.lineOne}</span>
              <span className="mt-2 block max-w-xl font-light normal-case italic leading-[1.02] text-sun text-4xl sm:text-5xl lg:text-[3.5rem]">
                {t.slogan.lineTwo}
              </span>
            </p>
            <p className="mt-6 max-w-md leading-relaxed text-cream/85">{t.slogan.body}</p>

            <figure className="mt-8 flex items-start gap-3 border-l-4 border-tang pl-4">
              <blockquote className="font-handlee text-xl leading-snug text-sun/95">&ldquo;{t.slogan.quote}&rdquo;</blockquote>
              <figcaption className="self-center font-lato text-[10px] font-black uppercase tracking-[0.2em] text-cream/60">
                {t.slogan.tomorrow}
              </figcaption>
            </figure>

            <p className="mt-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-cream/55">
              <MapPin size={13} className="text-tang" /> {t.slogan.note}
            </p>

            <Link
              href="/about"
              className="group mt-8 inline-flex w-fit items-center gap-2 border-2 border-sun/70 px-6 py-3.5 font-lato text-xs font-black uppercase tracking-[0.2em] text-sun transition-all hover:border-sun hover:bg-sun hover:text-night"
            >
              {t.welcome.moreAbout}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── CLASSES ─────────────────────────────────────────── */}
      <section className="bg-cream bg-dot-grid py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-center gap-6">
            <SectionHeader
              kicker={t.homeClasses.kicker}
              title={t.homeClasses.title}
              sub={t.homeClasses.sub}
            />
            <ClassesGrid />
            <Link
              href="/classes"
              className="group inline-flex items-center gap-2 rounded-full bg-night px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-sun transition-all hover:-translate-y-0.5 hover:bg-night-soft"
            >
              {t.homeClasses.viewAll}
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── MARQUEE RIBBON ─────────────────────────────────── */}
      <div className="overflow-hidden border-y-4 border-night/90 bg-night py-3.5" aria-hidden="true">
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-8">
              {t.classDetails.map((c) => (
                <span key={`${copy}-${c.name}`} className="flex items-center gap-8 font-lato text-xs font-black uppercase tracking-[0.22em] text-cream/90">
                  {c.name}
                  <Star size={12} className="fill-sun text-sun" />
                </span>
              ))}
              <span className="flex items-center gap-8 font-lato text-xs font-black uppercase tracking-[0.22em] text-sun">
                {t.fees.kicker}
                <Star size={12} className="fill-sun text-sun" />
              </span>
              <span className="flex items-center gap-8 font-lato text-xs font-black uppercase tracking-[0.22em] text-cream/90">
                {t.fees.mealsTitle} · {t.fees.mealsNote}
                <Star size={12} className="fill-sun text-sun" />
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── FEE & PRICE LIST ────────────────────────────────── */}
      <section id="fees" className="scroll-mt-28 bg-paper py-16">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="lg:sticky lg:top-28">
            <SectionHeader
              align="left"
              kicker={t.homeFees.kicker}
              title={t.homeFees.title}
              sub={t.homeFees.sub}
            />

            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { Icon: IndianRupee, label: t.fees.admissionTitle, value: formatInr(site.fees.admissionInr), chip: "bg-tang-soft text-tang-dark" },
                { Icon: Bus, label: t.fees.transportTitle, value: `${formatInr(site.fees.transportInr)}/mo`, chip: "bg-sky-soft text-sky-dark" },
                { Icon: Shirt, label: t.fees.uniformTitle, value: formatInr(site.fees.uniformInr), chip: "bg-grape-soft text-grape-dark" },
              ].map(({ Icon, label, value, chip }) => (
                <div key={label} className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-ink/5">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${chip}`}>
                    <Icon size={16} />
                  </span>
                  <p className="mt-2 text-[10px] font-black uppercase tracking-widest text-ink-soft">{label}</p>
                  <p className="mt-0.5 whitespace-nowrap font-lato text-[13px] font-black leading-tight text-ink">{value}</p>
                </div>
              ))}
            </div>

            <p className="mt-4 flex items-center gap-2 text-[11px] font-bold text-leaf-dark">
              <CheckCircle2 size={14} /> {t.fees.mealsTitle} — {t.fees.mealsNote}
            </p>

            <Link
              href="/fees"
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-tang px-6 py-3.5 font-lato text-xs font-black uppercase tracking-widest text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
            >
              {t.homeFees.viewAll}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div>
            <FeesTable compact />
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-ink-soft">
              <Star size={13} className="mt-0.5 shrink-0 fill-sun text-sun" />
              {t.fees.siblingNote} · {t.cart.gstNote}
            </p>
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ───────────────────────────────────── */}
      <section className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.features.kicker}
            title={t.features.title}
          />
          <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {t.features.items.map(({ label, desc }, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <div key={label} className="flex flex-col items-center gap-3 text-center">
                  <span className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 hover:-rotate-6 hover:scale-110 ${FEATURE_CHIPS[i]}`}>
                    <Icon size={30} strokeWidth={1.9} />
                  </span>
                  <p className="font-lato text-[13px] font-black leading-tight text-ink">{label}</p>
                  <p className="text-[11px] leading-snug text-ink-soft">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── WE CARE FOR · ages from the Sunrise poster ───────── */}
      <section className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader kicker={t.careFor.kicker} title={t.careFor.title} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[ShieldCheck, Star, GraduationCap, Sun].map((Icon, i) => {
              const item = t.careFor.items[i];
              return (
                <div key={item.label} className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 transition-all hover:-translate-y-1 hover:shadow-xl">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tang-soft text-tang-dark">
                    <Icon size={24} strokeWidth={2} />
                  </span>
                  <p className="mt-4 font-lato text-lg font-black leading-tight text-ink">{item.label}</p>
                  <p className="mt-1 text-[11px] font-black uppercase tracking-widest text-tang-dark">{item.ages}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── A DAY AT SUNRISE ──────────────────────────────────── */}
      <section className="bg-cream py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.day.kicker}
            title={t.day.title}
            sub={t.day.sub}
          />
          <div className="mt-10">
            <DailySchedule />
          </div>
        </div>
      </section>

      {/* ── GALLERY ─────────────────────────────────────────── */}
      <section className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.gallery.kicker}
            title={t.gallery.title}
          />
          <div className="mt-10">
            <Gallery />
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────── */}
      <section className="bg-cream bg-dot-grid py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.testimonials.kicker}
            title={t.testimonials.title}
          />
          <div className="mt-12">
            <Testimonials />
          </div>
        </div>
      </section>

      {/* ── FROM THE BLOG ───────────────────────────────────── */}
      <section className="bg-paper py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeader
              align="left"
              kicker={t.news.kicker}
              title={t.news.title}
            />
            <Link href="/blog" className="group inline-flex shrink-0 items-center gap-2 font-lato text-xs font-black uppercase tracking-widest text-tang-dark hover:text-tang">
              {t.news.allArticles} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </section>

      {/* ── ENROLL CTA ──────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <Image
          src="/images/love-to-learn.jpg"
          alt={t.cta.alt}
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-night/85 via-night/60 to-tang/40" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <p className="font-handlee text-2xl text-sun">{t.cta.kicker}</p>
          <h2 className="mt-2 max-w-2xl font-lato text-4xl font-black leading-[1.05] text-white sm:text-5xl">
            {t.cta.title}
          </h2>
          <p className="mt-4 max-w-md text-cream/90">{t.cta.body}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-sun px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-night shadow-xl transition-all hover:-translate-y-0.5 hover:bg-yellow-300">
              <Tag size={17} /> {t.cta.tourCta}
            </Link>
            <a href={telHref(site.phone)} className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white transition-all hover:bg-white hover:text-night">
              <Phone size={17} /> {site.phone}
            </a>
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ──────────────────────────────────────── */}
      <section className="bg-cream py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Newsletter />
        </div>
      </section>
    </>
  );
}
