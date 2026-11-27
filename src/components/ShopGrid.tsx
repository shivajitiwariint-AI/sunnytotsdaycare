"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Check, Truck, GraduationCap, Rocket, Utensils, Shirt, LayoutGrid, ArrowUpRight } from "lucide-react";
import { PRODUCT_CATEGORIES, formatInr, type Product, type ProductCategory } from "@/data/products";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";

const CATEGORY_ICONS: Record<ProductCategory, typeof Rocket> = {
  play: Rocket,
  learn: GraduationCap,
  mealtime: Utensils,
  wear: Shirt,
};

export default function ShopGrid({ products }: { products: Product[] }) {
  const { lang, t } = useLanguage();
  const { add } = useCart();
  const [category, setCategory] = useState<"all" | ProductCategory>("all");
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

  const filtered = category === "all" ? products : products.filter((p) => p.category === category);

  const handleAdd = (slug: string) => {
    add(slug, 1);
    setAddedSlug(slug);
    window.setTimeout(() => setAddedSlug((cur) => (cur === slug ? null : cur)), 1400);
  };

  return (
    <div>
      {/* filter chips */}
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.shop.filterAll}>
        <button
          type="button"
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={`flex items-center gap-1.5 rounded-full px-5 py-2.5 font-lato text-xs font-black uppercase tracking-widest transition-all ${
            category === "all"
              ? "scale-105 bg-tang text-white shadow-lg shadow-tang/30"
              : "bg-cream text-ink-soft ring-1 ring-ink/10 hover:bg-tang-soft hover:text-tang-dark"
          }`}
        >
          <LayoutGrid size={14} /> {t.shop.filterAll}
        </button>
        {PRODUCT_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat];
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={active}
              className={`flex items-center gap-1.5 rounded-full px-5 py-2.5 font-lato text-xs font-black uppercase tracking-widest transition-all ${
                active
                  ? "scale-105 bg-tang text-white shadow-lg shadow-tang/30"
                  : "bg-cream text-ink-soft ring-1 ring-ink/10 hover:bg-tang-soft hover:text-tang-dark"
              }`}
            >
              <Icon size={14} /> {t.shop.categories[cat]}
            </button>
          );
        })}
      </div>

      {/* free delivery strip */}
      <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs font-bold text-leaf-dark">
        <Truck size={16} /> {t.shop.freeShippingNote}
      </p>

      {/* products */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {filtered.map((product) => {
          const name = lang === "hi" ? product.nameHi : product.nameEn;
          const description = lang === "hi" ? product.descriptionHi : product.descriptionEn;
          const badge = lang === "hi" ? product.badgeHi : product.badgeEn;
          const justAdded = addedSlug === product.slug;
          return (
            <article
              key={product.slug}
              className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
            >
              <div className="relative aspect-square overflow-hidden bg-cream">
                <Link
                  href={`/shop/${product.slug}`}
                  aria-label={`${t.shop.viewDetails}: ${name}`}
                  className="absolute inset-0 z-10"
                >
                  <Image
                    src={product.image}
                    alt={name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                {badge && (
                  <span className="pointer-events-none absolute left-3 top-3 z-20 rounded-full bg-tang px-3 py-1 font-lato text-[9px] font-black uppercase tracking-widest text-white shadow-md">
                    {badge}
                  </span>
                )}
                <span className="pointer-events-none absolute right-3 top-3 z-20 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-ink-soft backdrop-blur">
                  {t.shop.categories[product.category]}
                </span>
                <span className="pointer-events-none absolute bottom-3 right-3 z-20 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white/90 text-tang opacity-0 shadow-md backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight size={17} />
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                <h3 className="font-lato text-sm font-black leading-snug text-ink">
                  <Link href={`/shop/${product.slug}`} className="transition-colors hover:text-tang-dark">{name}</Link>
                </h3>
                <p className="line-clamp-2 text-[11px] leading-snug text-ink-soft">{description}</p>
                <Link
                  href={`/shop/${product.slug}`}
                  className="mt-1 inline-flex w-fit items-center gap-1 text-[10px] font-black uppercase tracking-widest text-tang-dark transition-colors hover:text-tang"
                >
                  {t.shop.viewDetails} <ArrowUpRight size={12} />
                </Link>
                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                  <p className="font-lato text-lg font-black text-tang-dark">{formatInr(product.priceInr)}</p>
                  <button
                    type="button"
                    onClick={() => handleAdd(product.slug)}
                    aria-label={`${t.shop.addToCart}: ${name}`}
                    className={`flex h-11 items-center gap-1.5 rounded-2xl px-3.5 font-lato text-[11px] font-black uppercase tracking-wide transition-all active:scale-95 ${
                      justAdded ? "bg-leaf text-white" : "bg-tang text-white hover:bg-tang-dark"
                    }`}
                  >
                    {justAdded ? (
                      <><Check size={16} strokeWidth={3} /> {t.shop.added}</>
                    ) : (
                      <><ShoppingCart size={16} strokeWidth={2.4} /><span className="hidden sm:inline">{t.shop.addToCart}</span></>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
