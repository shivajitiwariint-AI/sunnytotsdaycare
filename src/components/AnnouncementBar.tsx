"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Megaphone, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const DISMISS_KEY = "fable-announcement-dismissed";

/** Slim CMS-managed announcement ribbon above the utility bar. */
export default function AnnouncementBar() {
  const { lang, site } = useLanguage();
  const [visible, setVisible] = useState(site.announcement.enabled);

  useEffect(() => {
    if (!site.announcement.enabled) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate banner visibility from settings + localStorage after mount
      setVisible(false);
      return;
    }
    const dismissed = window.localStorage.getItem(DISMISS_KEY);
     
    setVisible(dismissed !== site.announcement.en);
  }, [site.announcement.en, site.announcement.enabled]);

  if (!visible || !site.announcement.enabled) return null;

  const text = lang === "hi" ? site.announcement.hi : site.announcement.en;

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, site.announcement.en);
    setVisible(false);
  };

  return (
    <div className="relative bg-tang-dark text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2.5 px-10 py-2 text-center text-[11px] font-bold tracking-wide sm:text-xs">
        <Megaphone size={14} className="hidden shrink-0 text-sun sm:block" />
        <Link href={site.announcement.href || "/contact"} className="group inline-flex items-center gap-1.5 hover:text-sun">
          <span>{text}</span>
          <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/15 hover:text-white"
      >
        <X size={14} />
      </button>
    </div>
  );
}
