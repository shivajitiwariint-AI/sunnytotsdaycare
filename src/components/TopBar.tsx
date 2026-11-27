"use client";

import { MapPin, Phone, Mail, Clock, ThumbsUp, Camera, SquarePlay, Bird } from "lucide-react";
import { telHref } from "@/data/settings";
import { useLanguage } from "@/lib/i18n";

/** Slim utility bar above the header — phones, hours and socials. */
export default function TopBar() {
  const { lang, site } = useLanguage();
  const socials = [
    { label: "Facebook", href: site.social.facebook, Icon: ThumbsUp },
    { label: "Instagram", href: site.social.instagram, Icon: Camera },
    { label: "YouTube", href: site.social.youtube, Icon: SquarePlay },
    { label: "Twitter", href: site.social.twitter, Icon: Bird },
  ].filter((s) => s.href);

  return (
    <div className="hidden border-b border-ink/10 bg-paper text-[12px] text-ink-soft md:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6">
        <div className="flex items-center gap-5">
          <a href={telHref(site.phone)} className="flex items-center gap-1.5 transition-colors hover:text-tang">
            <Phone size={13} strokeWidth={2.4} className="text-tang" />
            <span className="font-bold text-ink">{site.phone}</span>
          </a>
          <a href={`mailto:${site.email}`} className="flex items-center gap-1.5 transition-colors hover:text-tang">
            <Mail size={13} strokeWidth={2.4} className="text-tang" />
            {site.email}
          </a>
          <span className="hidden items-center gap-1.5 lg:flex">
            <MapPin size={13} strokeWidth={2.4} className="text-tang" />
            {site.address}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-semibold text-leaf-dark">
            <Clock size={13} strokeWidth={2.4} />
            {lang === "hi" ? site.hours.hi : site.hours.en}
          </span>
          <span className="h-4 w-px bg-ink/15" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-cream text-ink-soft transition-all hover:-translate-y-0.5 hover:bg-tang hover:text-white"
              >
                <Icon size={13} strokeWidth={2.2} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
