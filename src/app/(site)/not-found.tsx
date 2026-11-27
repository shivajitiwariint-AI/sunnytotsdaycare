"use client";

import Link from "next/link";
import { Sun, Home } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <section className="flex flex-col items-center justify-center gap-6 bg-cream bg-dot-grid px-4 py-24 text-center">
      <span className="flex h-24 w-24 animate-wiggle items-center justify-center rounded-3xl bg-sun text-night shadow-xl">
        <Sun size={52} strokeWidth={1.8} />
      </span>
      <div>
        <p className="font-handlee text-3xl text-tang">{t.notFound.kicker}</p>
        <h1 className="mt-2 font-lato text-7xl font-black tracking-tight text-ink">{t.notFound.title}</h1>
        <p className="mx-auto mt-2 max-w-md text-ink-soft">{t.notFound.body}</p>
      </div>
      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-full bg-tang px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
      >
        <Home size={18} /> {t.notFound.cta}
      </Link>
    </section>
  );
}
