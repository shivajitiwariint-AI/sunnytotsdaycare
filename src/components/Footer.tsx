"use client";

import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ThumbsUp, Camera, SquarePlay, Bird, Heart } from "lucide-react";
import SunLogo from "@/components/SunLogo";
import { NAV_LINKS, CLASSES } from "@/data/site";
import { telHref } from "@/data/settings";
import { useLanguage } from "@/lib/i18n";

const SOCIAL_ICONS = [
  { key: "facebook" as const, label: "Facebook", Icon: ThumbsUp },
  { key: "instagram" as const, label: "Instagram", Icon: Camera },
  { key: "youtube" as const, label: "YouTube", Icon: SquarePlay },
  { key: "twitter" as const, label: "Twitter", Icon: Bird },
];

export default function Footer() {
  const { lang, t, site } = useLanguage();
  const socials = SOCIAL_ICONS.filter((s) => site.social[s.key]);
  return (
    <footer className="bg-night text-cream/85">
      {/* top strip */}
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 py-12 md:grid-cols-12 lg:gap-14">
          {/* brand + about */}
          <div className="md:col-span-3">
            <Link href="/" aria-label={t.logo.aria} className="inline-block">
              <SunLogo variant="light" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-cream/70">{t.footer.about}</p>
            <div className="mt-5 flex items-center gap-2">
              {socials.map(({ key, label, Icon }) => (
                <a
                  key={label}
                  href={site.social[key]}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10 transition-all hover:-translate-y-1 hover:bg-tang hover:text-white"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* quick links */}
          <nav className="md:col-span-2" aria-label={t.footer.explore}>
            <h3 className="font-lato text-xs font-black uppercase tracking-[0.25em] text-sun">{t.footer.explore}</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {NAV_LINKS.map(({ key, href }) => (
                <li key={key}>
                  <Link href={href} className="transition-colors hover:text-white">
                    {t.nav[key as keyof typeof t.nav]}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/orders" className="transition-colors hover:text-white">
                  {t.cart.orderHistory}
                </Link>
              </li>
              <li>
                <Link href="/classes#faq" className="transition-colors hover:text-white">
                  {t.footer.parentFaq}
                </Link>
              </li>
            </ul>
          </nav>

          {/* classes */}
          <nav className="md:col-span-3" aria-label={t.footer.ourClasses}>
            <h3 className="font-lato text-xs font-black uppercase tracking-[0.25em] text-sun">{t.footer.ourClasses}</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {CLASSES.map((c, i) => (
                <li key={c.id}>
                  <Link href={`/classes#${c.id}`} className="transition-colors hover:text-white">
                    {t.classDetails[i].name} <span className="text-cream/45">· {t.classDetails[i].ages}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* contact */}
          <div className="md:col-span-4">
            <h3 className="font-lato text-xs font-black uppercase tracking-[0.25em] text-sun">{t.footer.visitUs}</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-tang" /> {site.address}
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="shrink-0 text-tang" />
                <a href={telHref(site.phone)} className="font-bold text-white transition-colors hover:text-sun">
                  {site.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-tang" />
                <a href={`mailto:${site.email}`} className="transition-colors hover:text-white">
                  {site.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock size={18} className="shrink-0 text-tang" /> {lang === "hi" ? site.hours.hi : site.hours.en}
              </li>
            </ul>
            <a
              href={telHref(site.phone)}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-tang px-5 py-2.5 text-sm font-black text-white transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
            >
              <Phone size={16} /> {t.footer.callCta}
            </a>
          </div>
        </div>

        {/* bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-5 text-[11px] text-cream/55 sm:flex-row">
          <p>© 2026 {site.name} Children Kindergarten. {t.footer.rights}</p>
          <p className="flex items-center gap-1.5">
            <Heart size={12} className="fill-berry text-berry" /> {t.footer.madeWith}
          </p>
        </div>
      </div>
    </footer>
  );
}
