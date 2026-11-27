"use client";

import { MapPin, Phone, Mail, Clock, CarFront, BusFront, TrainFront } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import MapCard from "@/components/MapCard";
import { telHref } from "@/data/settings";
import { useLanguage } from "@/lib/i18n";

const TRANSPORT_ICONS = [CarFront, BusFront, TrainFront];

export default function ContactContent() {
  const { lang, t, site } = useLanguage();

  return (
    <>
      <PageHeader kicker={t.contact.kicker} title={t.contact.title} crumb={t.contact.crumb} />

      <section className="bg-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-5">
          {/* form */}
          <div className="lg:col-span-3">
            <ContactForm />
          </div>

          {/* info + map */}
          <aside className="flex flex-col gap-6 lg:col-span-2">
            <div className="rounded-3xl bg-night p-6 text-cream">
              <h2 className="font-handlee text-2xl text-sun">{t.contact.visitTitle}</h2>
              <ul className="mt-4 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin size={19} className="mt-0.5 shrink-0 text-tang" />
                  {site.address}
                </li>
                <li className="flex items-center gap-3">
                  <Phone size={19} className="shrink-0 text-tang" />
                  <a href={telHref(site.phone)} className="font-bold text-white hover:text-sun">{site.phone}</a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail size={19} className="shrink-0 text-tang" />
                  <a href={`mailto:${site.email}`} className="break-all hover:text-white">{site.email}</a>
                </li>
                <li className="flex items-start gap-3">
                  <Clock size={19} className="mt-0.5 shrink-0 text-tang" />
                  <span>
                    {lang === "hi" ? site.hours.hi : site.hours.en}<br />
                    <span className="text-cream/60">{t.contact.admissionsNote}</span>
                  </span>
                </li>
              </ul>

              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-sun/90">{t.contact.gettingThere}</p>
                <ul className="mt-3 space-y-2.5 text-xs text-cream/80">
                  {t.contact.gettingThereItems.map((text, i) => {
                    const Icon = TRANSPORT_ICONS[i] ?? CarFront;
                    return (
                      <li key={i} className="flex items-start gap-2.5">
                        <Icon size={16} className="mt-0.5 shrink-0 text-sun" />
                        {text}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* illustrated map */}
            <MapCard />
          </aside>
        </div>
      </section>
    </>
  );
}
