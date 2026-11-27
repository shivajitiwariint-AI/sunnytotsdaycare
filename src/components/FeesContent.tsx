"use client";

import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Bus, CalendarCheck, CheckCircle2, IndianRupee,
  Phone, Shirt, Sparkles, Users, Utensils,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import SectionHeader from "@/components/SectionHeader";
import FeesTable from "@/components/FeesTable";
import FaqAccordion from "@/components/FaqAccordion";
import { telHref } from "@/data/settings";
import { formatInr } from "@/data/products";
import { useLanguage } from "@/lib/i18n";

export default function FeesContent() {
  const { t, site } = useLanguage();

  const extras = [
    {
      Icon: IndianRupee,
      title: t.fees.admissionTitle,
      amount: formatInr(site.fees.admissionInr),
      suffix: "",
      note: t.fees.admissionNote,
      chip: "bg-tang-soft text-tang-dark",
    },
    {
      Icon: Bus,
      title: t.fees.transportTitle,
      amount: formatInr(site.fees.transportInr),
      suffix: t.fees.perMonth,
      note: t.fees.transportNote,
      chip: "bg-sky-soft text-sky-dark",
    },
    {
      Icon: Shirt,
      title: t.fees.uniformTitle,
      amount: formatInr(site.fees.uniformInr),
      suffix: "",
      note: t.fees.uniformNote,
      chip: "bg-grape-soft text-grape-dark",
    },
    {
      Icon: Users,
      title: t.fees.siblingTitle,
      amount: `${site.fees.siblingDiscountPct}%`,
      suffix: "off",
      note: t.fees.siblingNote,
      chip: "bg-leaf-soft text-leaf-dark",
    },
  ];

  return (
    <>
      <PageHeader kicker={t.fees.kicker} title={t.fees.title} crumb={t.fees.crumb} />

      {/* one-time & optional extras */}
      <section className="bg-paper py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mx-auto max-w-2xl text-center leading-relaxed text-ink-soft">{t.fees.sub}</p>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {extras.map(({ Icon, title, amount, suffix, note, chip }) => (
              <div
                key={title}
                className="group flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${chip}`}>
                  <Icon size={23} strokeWidth={2} />
                </span>
                <p className="mt-4 font-lato text-sm font-black text-ink">{title}</p>
                <p className="mt-1 font-lato text-2xl font-black leading-none text-tang-dark">
                  {amount}
                  {suffix && <span className="ml-1 text-[10px] font-bold uppercase tracking-wide text-ink-soft">{suffix}</span>}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">{note}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 flex flex-wrap items-center justify-center gap-2 text-center text-xs font-bold text-leaf-dark">
            <Utensils size={15} />
            {t.fees.mealsTitle} — {t.fees.mealsNote}
          </p>
        </div>
      </section>

      {/* full fee table */}
      <section className="bg-cream bg-dot-grid py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.fees.kicker}
            title={t.fees.tableTitle}
            sub={t.homeFees.note}
          />
          <div className="mx-auto mt-9 max-w-4xl">
            <FeesTable />
          </div>
          <p className="mx-auto mt-4 flex max-w-4xl items-start gap-2 text-[11px] leading-relaxed text-ink-soft">
            <BadgeCheck size={14} className="mt-0.5 shrink-0 text-leaf-dark" />
            {t.cart.gstNote}
          </p>
        </div>
      </section>

      {/* included + how fees work */}
      <section className="bg-paper py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-white p-7 shadow-sm ring-1 ring-ink/5 sm:p-9">
            <span className="inline-flex -rotate-2 items-center gap-2 font-handlee text-2xl text-tang">
              <Sparkles size={19} /> {t.fees.includedTitle}
            </span>
            <ul className="mt-6 space-y-3.5">
              {t.fees.included.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm font-semibold leading-relaxed text-ink">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-leaf-soft">
                    <CheckCircle2 size={15} className="text-leaf-dark" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-[2rem] bg-night p-7 text-cream shadow-xl sm:p-9">
            <div aria-hidden="true" className="absolute -right-10 -top-10 h-36 w-36 rounded-full border-[16px] border-tang/20" />
            <span className="inline-flex items-center gap-2 font-handlee text-2xl text-sun">
              <CalendarCheck size={19} /> {t.fees.paymentTitle}
            </span>
            <ol className="mt-6 space-y-4">
              {t.fees.paymentPoints.map((point, i) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-cream/85">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sun font-lato text-[11px] font-black text-night">
                    {i + 1}
                  </span>
                  {point}
                </li>
              ))}
            </ol>
            <a
              href={telHref(site.phone)}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-tang px-5 py-3 font-lato text-xs font-black uppercase tracking-widest text-white transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
            >
              <Phone size={15} /> {t.footer.callCta}
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-28 bg-cream py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeader
            kicker={t.fees.faqKicker}
            title={t.fees.faqTitle}
            sub={t.fees.faqSub}
          />
          <div className="mt-10">
            <FaqAccordion items={t.fees.faqs} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-tang">
        <div aria-hidden="true" className="absolute inset-0 bg-crayon-stripes" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-5 px-4 py-16 text-center sm:px-6">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-white ring-2 ring-white/50">
            <IndianRupee size={26} />
          </span>
          <h2 className="font-lato text-3xl font-black tracking-tight text-white sm:text-4xl">{t.fees.ctaTitle}</h2>
          <p className="max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">{t.fees.ctaBody}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-2 rounded-full bg-night px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-sun transition-all hover:-translate-y-0.5 hover:bg-night-soft"
            >
              {t.fees.ctaBtn}
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href={telHref(site.phone)}
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white transition-all hover:bg-white hover:text-tang-dark"
            >
              <Phone size={17} /> {site.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
