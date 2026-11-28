"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu, X, Home, Smile, Blocks, PencilLine, Phone, ShoppingCart, ChevronRight, Globe, IndianRupee,
} from "lucide-react";
import SunLogo from "@/components/SunLogo";
import { NAV_LINKS } from "@/data/site";
import { telHref } from "@/data/settings";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";

const NAV_ICONS: Record<string, typeof Home> = {
  home: Home,
  about: Smile,
  classes: Blocks,
  fees: IndianRupee,
  blog: PencilLine,
  shop: ShoppingCart,
  contact: Phone,
};

/** Sticky header — fable logo left, icon-above-label nav (full-height orange active tab) + language toggle + cart. */
export default function Header() {
  const pathname = usePathname();
  const { lang, setLang, t, site } = useLanguage();
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
     
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile menu on navigation
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-ink/10 bg-white/95 backdrop-blur transition-shadow duration-300 ${
        scrolled ? "shadow-[0_8px_30px_-12px_rgba(63,58,51,0.35)]" : ""
      }`}
    >
      <div className="flex w-full items-stretch justify-between px-4 sm:px-6 lg:px-10">
        {/* logo */}
        <Link
          href="/"
          aria-label={t.logo.aria}
          className={`relative z-10 flex items-center py-2 transition-transform hover:scale-[1.03] ${
            scrolled ? "md:mt-0" : "md:-mt-11"
          }`}
        >
          <SunLogo compact={scrolled} />
        </Link>

        {/* desktop icon navigation — full height tabs */}
        <nav aria-label={t.header.primaryNav} className="hidden items-stretch md:flex">
          {NAV_LINKS.map(({ key, href }) => {
            const Icon = NAV_ICONS[key] ?? Home;
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={key}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group flex w-[52px] flex-col items-center justify-center gap-1 border-b-[3px] px-1 pt-1 outline-none transition-colors duration-200 focus-visible:text-tang-dark lg:w-[66px] xl:w-[78px] ${
                  active
                    ? "border-tang text-tang-dark"
                    : "border-transparent text-fable hover:border-sun hover:text-tang"
                }`}
              >
                <Icon
                  size={28}
                  strokeWidth={active ? 2.3 : 1.9}
                  className="transition-colors duration-200"
                />
                <span className="text-[9px] font-semibold leading-none lg:text-[10px] xl:text-[11px]">{t.nav[key as keyof typeof t.nav]}</span>
              </Link>
            );
          })}

          {/* language toggle */}
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            aria-label={t.header.switchLanguage}
            className="group my-auto ml-2 flex h-10 items-center gap-1.5 rounded-full border border-fable/20 bg-paper px-2.5 text-[11px] font-black text-fable transition-all hover:border-tang hover:text-tang-dark xl:ml-3 xl:h-11 xl:px-3 xl:text-xs"
          >
            <Globe size={19} strokeWidth={2.1} className="transition-transform duration-300 group-hover:rotate-12" />
            {lang === "en" ? "हिं" : "EN"}
          </button>

          {/* cart */}
          <Link
            href="/cart"
            aria-label={t.cart.title}
            className="relative my-auto ml-2 mr-2 flex h-10 w-10 items-center justify-center rounded-full bg-fable text-white transition-all hover:bg-tang xl:h-11 xl:w-11"
          >
            <ShoppingCart size={24} strokeWidth={2.1} />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-tang px-1 text-[10px] font-black text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        </nav>

        {/* mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            aria-label={t.cart.title}
            className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-fable text-white"
          >
            <ShoppingCart size={24} strokeWidth={2.1} />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-tang px-1 text-[10px] font-black text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t.header.closeMenu : t.header.openMenu}
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tang text-white shadow-md shadow-tang/30 transition-transform active:scale-95"
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* mobile menu */}
      {open && (
        <div className="border-t border-ink/10 bg-white px-4 pb-5 pt-2 shadow-xl md:hidden">
          <ul className="divide-y divide-ink/5">
            {NAV_LINKS.map(({ key, href }) => {
              const Icon = NAV_ICONS[key] ?? Home;
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <li key={key}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center justify-between rounded-xl border-l-4 px-3 py-3 font-bold transition-colors ${
                      active
                        ? "border-tang bg-white text-tang-dark"
                        : "border-transparent text-ink hover:text-tang"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={24} className={`transition-colors ${active ? "text-tang" : "text-ink-soft group-hover:text-tang"}`} strokeWidth={active ? 2.4 : 1.8} />
                      {t.nav[key as keyof typeof t.nav]}
                    </span>
                    <ChevronRight size={18} className="text-ink/30" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center justify-between gap-3">
            <a
              href={telHref(site.phone)}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-tang py-3 font-lato font-black text-white shadow-md shadow-tang/30"
            >
              <Phone size={19} /> {site.phone}
            </a>
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              aria-label={t.header.switchLanguage}
              className="flex items-center gap-1.5 rounded-2xl border border-fable/20 bg-paper px-4 py-3 text-sm font-black text-fable"
            >
              <Globe size={19} /> {lang === "en" ? "हिं" : "EN"}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
