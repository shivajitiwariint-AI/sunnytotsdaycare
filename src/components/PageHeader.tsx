"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

type PageHeaderProps = {
  kicker: string;
  title: string;
  crumb: string;
};

/** Inner-page hero band with breadcrumb, matching the Sunrise look. */
export default function PageHeader({ kicker, title, crumb }: PageHeaderProps) {
  const { t } = useLanguage();
  return (
    <section className="relative overflow-hidden border-b border-ink/5 bg-sky-soft bg-dot-grid">
      {/* decorative arcs */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[26px] border-white/50" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full border-[26px] border-white/40" />

      <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 sm:py-16">
        <p className="font-handlee text-2xl text-sky-dark">{kicker}</p>
        <h1 className="mt-2 font-lato text-4xl font-black tracking-tight text-ink sm:text-5xl">{title}</h1>
        <nav aria-label="Breadcrumb" className="mt-5 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-soft">
          <Link href="/" className="flex items-center gap-1 transition-colors hover:text-tang-dark">
            <Home size={13} strokeWidth={2.5} /> {t.crumbHome}
          </Link>
          <ChevronRight size={13} className="text-ink/30" />
          <span className="text-tang-dark">{crumb}</span>
        </nav>
      </div>
    </section>
  );
}
