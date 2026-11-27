"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronRight, Home, Minus, Plus,
  ShoppingCart, Sparkles, Truck, Zap,
} from "lucide-react";
import { formatInr, type Product } from "@/data/products";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";

type ProductDetailContentProps = {
  product: Product;
  related: Product[];
};

export default function ProductDetailContent({ product, related }: ProductDetailContentProps) {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const name = lang === "hi" ? product.nameHi : product.nameEn;
  const description = lang === "hi" ? product.descriptionHi : product.descriptionEn;
  const badge = lang === "hi" ? product.badgeHi : product.badgeEn;
  const maxQty = Math.max(1, Math.min(99, product.stock));
  const soldOut = product.stock <= 0;

  const handleAdd = () => {
    if (soldOut) return;
    add(product.slug, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const buyNow = () => {
    if (soldOut) return;
    add(product.slug, qty);
    router.push("/checkout");
  };

  return (
    <>
      {/* breadcrumb band */}
      <div className="border-b border-ink/5 bg-sky-soft bg-dot-grid">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-6xl flex-wrap items-center gap-1.5 px-4 py-4 text-[11px] font-bold uppercase tracking-wider text-ink-soft sm:px-6"
        >
          <Link href="/" className="flex items-center gap-1 transition-colors hover:text-tang-dark">
            <Home size={12} strokeWidth={2.5} /> {t.crumbHome}
          </Link>
          <ChevronRight size={12} className="text-ink/30" />
          <Link href="/shop" className="transition-colors hover:text-tang-dark">{t.nav.shop}</Link>
          <ChevronRight size={12} className="text-ink/30" />
          <span className="text-tang-dark">{name}</span>
        </nav>
      </div>

      <section className="bg-paper py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
            {/* image */}
            <div className="relative overflow-hidden rounded-[2rem] bg-cream shadow-xl ring-1 ring-ink/5 lg:sticky lg:top-28">
              <div className="relative aspect-square">
                <Image
                  src={product.image}
                  alt={name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                {badge && (
                  <span className="absolute left-5 top-5 rounded-full bg-tang px-3.5 py-1.5 font-lato text-[10px] font-black uppercase tracking-widest text-white shadow-lg">
                    {badge}
                  </span>
                )}
                <span className="absolute right-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-ink-soft backdrop-blur">
                  {t.shop.categories[product.category]}
                </span>
              </div>
            </div>

            {/* copy */}
            <div>
              <Link
                href="/shop"
                className="group inline-flex items-center gap-1.5 font-lato text-[11px] font-black uppercase tracking-widest text-ink-soft transition-colors hover:text-tang-dark"
              >
                <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
                {t.shop.backToShop}
              </Link>

              <h1 className="mt-3 font-lato text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
                {name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <p className="font-lato text-3xl font-black text-tang-dark">{formatInr(product.priceInr)}</p>
                {soldOut ? (
                  <span className="rounded-full bg-berry-soft px-3 py-1 text-[10px] font-black uppercase tracking-widest text-berry-dark">
                    {t.shop.outOfStock}
                  </span>
                ) : product.stock <= 5 ? (
                  <span className="rounded-full bg-tang-soft px-3 py-1 text-[10px] font-black uppercase tracking-widest text-tang-dark">
                    {t.shop.lowStock.replace("{count}", String(product.stock))}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-soft px-3 py-1 text-[10px] font-black uppercase tracking-widest text-leaf-dark">
                    <CheckCircle2 size={12} /> {t.shop.inStock}
                  </span>
                )}
              </div>

              <p className="mt-5 leading-relaxed text-ink-soft">{description}</p>

              <div className="mt-6 rounded-2xl bg-cream p-5 ring-1 ring-ink/5">
                <p className="flex items-center gap-2 font-lato text-xs font-black uppercase tracking-widest text-ink">
                  <Sparkles size={15} className="text-tang" /> {t.shop.whatYouGet}
                </p>
                <ul className="mt-3 space-y-2">
                  {t.shop.productPerks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-ink">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-leaf-dark" /> {perk}
                    </li>
                  ))}
                </ul>
              </div>

              {/* quantity + actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full bg-cream ring-1 ring-ink/10">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1 || soldOut}
                    aria-label={`${t.shop.quantity} −`}
                    className="flex h-12 w-12 items-center justify-center rounded-full text-ink transition-colors hover:bg-tang-soft disabled:opacity-40"
                  >
                    <Minus size={17} strokeWidth={2.6} />
                  </button>
                  <span className="w-10 text-center font-lato text-base font-black tabular-nums text-ink" aria-live="polite">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    disabled={qty >= maxQty || soldOut}
                    aria-label={`${t.shop.quantity} +`}
                    className="flex h-12 w-12 items-center justify-center rounded-full text-ink transition-colors hover:bg-tang-soft disabled:opacity-40"
                  >
                    <Plus size={17} strokeWidth={2.6} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={soldOut}
                  className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 font-lato text-xs font-black uppercase tracking-widest text-white shadow-lg transition-all active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none ${
                    added ? "bg-leaf shadow-leaf/25" : "bg-tang shadow-tang/25 hover:-translate-y-0.5 hover:bg-tang-dark"
                  }`}
                >
                  {added ? (
                    <><Check size={16} strokeWidth={3} /> {t.shop.added}</>
                  ) : (
                    <><ShoppingCart size={16} /> {t.shop.addToCart}</>
                  )}
                </button>

                <button
                  type="button"
                  onClick={buyNow}
                  disabled={soldOut}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-night px-6 font-lato text-xs font-black uppercase tracking-widest text-night transition-all hover:bg-night hover:text-sun disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                >
                  <Zap size={15} /> {t.shop.buyNow}
                </button>
              </div>

              {/* delivery notes */}
              <div className="mt-6 space-y-2.5 border-t border-ink/10 pt-5 text-xs font-semibold text-ink-soft">
                <p className="flex items-start gap-2">
                  <Truck size={15} className="mt-0.5 shrink-0 text-leaf-dark" /> {t.shop.deliveryInfo}
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-leaf-dark" /> {t.shop.secureCheckout}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-ink/40">
                  {t.shop.sku}: FBL-{String(product.id).padStart(3, "0")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* related */}
      {related.length > 0 && (
        <section className="bg-cream bg-dot-grid py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-handlee text-2xl text-tang">{t.shop.relatedTitle}</p>
                <p className="mt-1 text-sm text-ink-soft">{t.shop.relatedSub}</p>
              </div>
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2 font-lato text-[11px] font-black uppercase tracking-widest text-tang-dark hover:text-tang"
              >
                {t.shop.backToShop} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-3 sm:gap-6">
              {related.map((item) => {
                const relName = lang === "hi" ? item.nameHi : item.nameEn;
                const relBadge = lang === "hi" ? item.badgeHi : item.badgeEn;
                return (
                  <Link
                    key={item.slug}
                    href={`/shop/${item.slug}`}
                    className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-cream">
                      <Image
                        src={item.image}
                        alt={relName}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {relBadge && (
                        <span className="absolute left-3 top-3 rounded-full bg-tang px-2.5 py-1 font-lato text-[9px] font-black uppercase tracking-widest text-white shadow-md">
                          {relBadge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-3 p-4">
                      <div>
                        <h2 className="font-lato text-sm font-black text-ink group-hover:text-tang-dark">{relName}</h2>
                        <p className="mt-1 font-lato text-lg font-black text-tang-dark">{formatInr(item.priceInr)}</p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-tang transition-colors group-hover:bg-tang group-hover:text-white">
                        <ArrowRight size={16} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
