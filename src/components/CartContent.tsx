"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, CheckCircle2, History, Minus, Plus, ShoppingBag, ShoppingCart, Trash2, Truck,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CartSummary from "@/components/CartSummary";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { formatInr } from "@/data/products";
import { SHOP } from "@/data/shop";

export default function CartContent() {
  const { t, lang } = useLanguage();
  const { lines, count, subtotal, setQty, remove, clear, productOf, hydrated } = useCart();

  const toFreeDelivery = Math.max(0, SHOP.freeDeliveryAbove - subtotal);
  const freeProgress = Math.min(100, Math.round((subtotal / SHOP.freeDeliveryAbove) * 100));

  // ── loading (before localStorage hydrates) ─────────────────
  if (!hydrated) {
    return (
      <>
        <PageHeader kicker={t.cart.kicker} title={t.cart.title} crumb={t.cart.title} />
        <section className="bg-paper py-12">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-5" aria-hidden="true">
            <div className="h-72 animate-pulse rounded-3xl bg-ink/5 lg:col-span-3" />
            <div className="h-96 animate-pulse rounded-3xl bg-ink/5 lg:col-span-2" />
          </div>
        </section>
      </>
    );
  }

  // ── empty cart ─────────────────────────────────────────────
  if (lines.length === 0) {
    return (
      <>
        <PageHeader kicker={t.cart.kicker} title={t.cart.title} crumb={t.cart.title} />
        <section className="bg-paper">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-20 text-center">
            <span className="flex h-28 w-28 animate-float items-center justify-center rounded-[2rem] bg-sun-soft text-tang shadow-inner">
              <ShoppingCart size={54} strokeWidth={1.6} />
            </span>
            <p className="font-lato text-xl font-black text-ink">{t.cart.empty}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-tang px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
              >
                {t.cart.emptyCta} <ArrowRight size={17} strokeWidth={2.6} />
              </Link>
              <Link
                href="/orders"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 px-6 py-3.5 font-lato text-sm font-black uppercase tracking-widest text-ink-soft transition-all hover:border-tang hover:text-tang-dark"
              >
                <History size={16} /> {t.cart.orderHistory}
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  // ── cart with items ────────────────────────────────────────
  return (
    <>
      <PageHeader kicker={t.cart.kicker} title={t.cart.title} crumb={t.cart.title} />

      <section className="bg-paper">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-5">
          {/* line items */}
          <div className="lg:col-span-3">
            <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 bg-paper px-5 py-4 sm:px-6">
                <h2 className="flex items-center gap-2 font-lato font-black text-ink">
                  <ShoppingBag size={18} className="text-tang" />
                  {count} {t.cart.itemsInCart}
                </h2>
                <button
                  type="button"
                  onClick={clear}
                  className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-berry-dark transition-colors hover:text-berry"
                >
                  <Trash2 size={13} /> {t.cart.clearCart}
                </button>
              </div>

              <ul className="divide-y divide-ink/5">
                {lines.map((line) => {
                  const product = productOf(line.slug);
                  if (!product) return null;
                  const name = lang === "hi" ? product.nameHi : product.nameEn;
                  return (
                    <li key={line.slug} className="flex gap-3 p-4 sm:gap-4 sm:p-5">
                      <Link
                        href={`/shop/${product.slug}`}
                        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream sm:h-24 sm:w-24"
                      >
                        <Image src={product.image} alt={name} fill sizes="96px" className="object-cover transition-transform duration-300 hover:scale-105" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link href={`/shop/${product.slug}`} className="font-lato text-sm font-black leading-snug text-ink transition-colors hover:text-tang-dark">
                          {name}
                        </Link>
                        <p className="mt-0.5 text-xs font-bold text-ink-soft">
                          {formatInr(product.priceInr)} · {lang === "hi" ? "प्रति पीस" : "each"}
                        </p>
                        <div className="mt-2 inline-flex items-center rounded-full bg-cream ring-1 ring-ink/10">
                          <button
                            type="button"
                            onClick={() => setQty(line.slug, line.qty - 1)}
                            aria-label={`${t.cart.qty} −`}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-tang-soft"
                          >
                            <Minus size={15} strokeWidth={2.6} />
                          </button>
                          <span className="w-8 text-center font-lato text-sm font-black tabular-nums text-ink">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(line.slug, line.qty + 1)}
                            aria-label={`${t.cart.qty} +`}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-tang-soft"
                          >
                            <Plus size={15} strokeWidth={2.6} />
                          </button>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <p className="font-lato text-base font-black text-tang-dark">{formatInr(product.priceInr * line.qty)}</p>
                        <button
                          type="button"
                          onClick={() => remove(line.slug)}
                          aria-label={t.cart.remove.replace("{name}", name)}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-cream text-ink-soft transition-all hover:bg-berry-soft hover:text-berry-dark"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* free-delivery meter */}
            <div className="mt-4 rounded-2xl bg-leaf-soft px-4 py-3.5">
              <div className="flex items-center justify-between gap-3 text-xs font-bold text-leaf-dark">
                <span className="flex items-center gap-2">
                  <Truck size={16} className="shrink-0" />
                  {toFreeDelivery > 0
                    ? t.cart.moreForFree.replace("{amount}", formatInr(toFreeDelivery))
                    : t.cart.freeDeliveryUnlocked}
                </span>
                <span className="tabular-nums">{freeProgress}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/70" aria-hidden="true">
                <div className="h-full rounded-full bg-leaf transition-all duration-500" style={{ width: `${freeProgress}%` }} />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2 font-lato text-xs font-black uppercase tracking-widest text-ink-soft transition-colors hover:text-tang-dark"
              >
                <ArrowRight size={15} className="rotate-180 transition-transform group-hover:-translate-x-1" />
                {t.cart.emptyCta}
              </Link>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-soft">
                <CheckCircle2 size={13} className="text-leaf" /> {t.cart.gstNote}
              </p>
            </div>
          </div>

          {/* summary + checkout CTA */}
          <div className="lg:sticky lg:top-28 lg:col-span-2">
            <CartSummary editableCoupon>
              <Link
                href="/checkout"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-tang px-6 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
              >
                {t.cart.proceedCheckout}
                <ArrowRight size={17} strokeWidth={2.6} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/orders"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 font-lato text-xs font-black uppercase tracking-widest text-cream/80 transition-colors hover:border-sun hover:text-sun"
              >
                <History size={15} /> {t.cart.orderHistory}
              </Link>
            </CartSummary>
          </div>
        </div>
      </section>
    </>
  );
}
