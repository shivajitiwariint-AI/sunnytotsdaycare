"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, CalendarDays, CheckCircle2, Copy, CreditCard, MapPin, PartyPopper,
  Phone, Repeat2, ShoppingBag, Truck, UserRound,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { findOrder, type StoredOrder } from "@/lib/orders";
import { formatInr } from "@/data/products";
import { telHref } from "@/data/settings";

function formatDate(iso: string, lang: "en" | "hi") {
  return new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function OrderContent({ orderNumber }: { orderNumber: string }) {
  const { t, lang, site } = useLanguage();
  const router = useRouter();
  const { add } = useCart();
  const [state, setState] = useState<"loading" | "found" | "missing">("loading");
  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const found = findOrder(orderNumber);
    if (found) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage snapshot must hydrate after mount
      setOrder(found);
       
      setState("found");
    } else {
      setState("missing");
    }
  }, [orderNumber]);

  const reorder = () => {
    if (!order) return;
    for (const item of order.items) add(item.slug, item.qty);
    router.push("/cart");
  };

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard permissions can be denied — the number is visible anyway
    }
  };

  if (state === "loading") {
    return (
      <>
        <PageHeader kicker={t.order.kicker} title={t.order.title} crumb={t.order.crumb} />
        <section className="bg-paper py-12">
          <div className="mx-auto max-w-4xl space-y-4 px-4 sm:px-6" aria-hidden="true">
            <div className="h-40 animate-pulse rounded-3xl bg-ink/5" />
            <div className="h-64 animate-pulse rounded-3xl bg-ink/5" />
          </div>
        </section>
      </>
    );
  }

  if (state === "missing" || !order) {
    return (
      <>
        <PageHeader kicker={t.order.kicker} title={t.order.title} crumb={t.order.crumb} />
        <section className="bg-paper">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-5 px-4 py-20 text-center">
            <span className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-sun-soft text-tang">
              <ShoppingBag size={46} strokeWidth={1.6} />
            </span>
            <h1 className="font-lato text-2xl font-black text-ink">{t.order.notFoundTitle}</h1>
            <p className="max-w-md text-sm leading-relaxed text-ink-soft">
              {t.order.notFoundBody.replace("{orderNumber}", orderNumber)}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={telHref(site.phone)}
                className="inline-flex items-center gap-2 rounded-full bg-tang px-6 py-3.5 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
              >
                <Phone size={16} /> {t.order.callUs}
              </a>
              <Link
                href="/orders"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 px-6 py-3 font-lato text-sm font-black uppercase tracking-widest text-ink-soft transition-all hover:border-tang hover:text-tang-dark"
              >
                {t.order.viewOrders}
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const firstName = order.customer.name.split(" ")[0] || order.customer.name;

  return (
    <>
      <PageHeader kicker={t.order.kicker} title={t.order.title} crumb={t.order.crumb} />

      <section className="bg-paper py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {/* celebration */}
          <div className="relative overflow-hidden rounded-[2rem] bg-leaf-soft p-6 text-center shadow-sm ring-1 ring-leaf/20 sm:p-9">
            <div aria-hidden="true" className="absolute -left-8 -top-8 h-28 w-28 rounded-full border-[14px] border-white/60" />
            <div aria-hidden="true" className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full border-[16px] border-white/50" />
            <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-leaf text-white shadow-lg shadow-leaf/30">
              <PartyPopper size={38} />
            </span>
            <h1 className="relative mt-4 font-lato text-2xl font-black tracking-tight text-leaf-dark sm:text-3xl">
              {t.order.successTitle}
            </h1>
            <p className="relative mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink">
              {t.order.successBody
                .replace("{name}", firstName)
                .replace("{orderNumber}", order.orderNumber)
                .replace("{phone}", order.customer.phone)}
            </p>

            <div className="relative mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-ink-soft">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} className="text-leaf-dark" />
                {t.order.placedOn} {formatDate(order.createdAt, lang)}
              </span>
              <span className="flex items-center gap-1.5">
                <Truck size={14} className="text-leaf-dark" />
                {t.order.deliveryValue}
              </span>
            </div>

            <button
              type="button"
              onClick={copyNumber}
              className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-lato text-sm font-black tracking-wide text-ink shadow-sm ring-1 ring-ink/5 transition-colors hover:bg-cream"
              title={t.order.orderNumber}
            >
              <span className="text-[10px] font-black uppercase tracking-widest text-ink-soft">{t.order.orderNumber}</span>
              {order.orderNumber}
              <Copy size={13} className={copied ? "text-leaf-dark" : "text-ink-soft"} />
              {copied && <span className="text-[10px] font-bold text-leaf-dark">✓</span>}
            </button>
          </div>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            {/* items */}
            <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5">
              <h2 className="flex items-center gap-2 border-b border-ink/5 bg-paper px-5 py-4 font-lato font-black text-ink">
                <ShoppingBag size={18} className="text-tang" /> {t.order.itemsTitle}
              </h2>
              <ul className="divide-y divide-ink/5">
                {order.items.map((item) => {
                  const name = lang === "hi" ? item.nameHi : item.nameEn;
                  return (
                    <li key={item.slug} className="flex items-center gap-3 p-4 sm:p-5">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                        <Image src={item.image} alt={name} fill sizes="64px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-black leading-snug text-ink">{name}</p>
                        <p className="mt-0.5 text-[11px] font-bold text-ink-soft">
                          {formatInr(item.unitPrice)} × {item.qty}
                        </p>
                      </div>
                      <p className="font-lato text-sm font-black tabular-nums text-tang-dark">{formatInr(item.lineTotal)}</p>
                    </li>
                  );
                })}
              </ul>
              <dl className="space-y-2 border-t border-ink/5 bg-cream/60 px-5 py-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">{t.order.subtotal}</dt>
                  <dd className="font-bold tabular-nums text-ink">{formatInr(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">{t.order.delivery}</dt>
                  <dd className="font-bold tabular-nums text-ink">
                    {order.deliveryFee === 0 ? <span className="text-leaf-dark">{t.cart.free}</span> : formatInr(order.deliveryFee)}
                  </dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-leaf-dark">
                    <dt>{t.order.discount}{order.coupon ? ` (${order.coupon})` : ""}</dt>
                    <dd className="font-bold tabular-nums">−{formatInr(order.discount)}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-ink/10 pt-2.5">
                  <dt className="font-lato font-black text-ink">{t.order.totalLabel}</dt>
                  <dd className="font-lato text-xl font-black tabular-nums text-tang-dark">{formatInr(order.total)}</dd>
                </div>
              </dl>
            </div>

            {/* details */}
            <div className="space-y-4">
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
                <h2 className="flex items-center gap-2 font-lato text-sm font-black text-ink">
                  <UserRound size={16} className="text-tang" /> {t.order.detailsTitle}
                </h2>
                <dl className="mt-3 space-y-3 text-xs">
                  <div>
                    <dt className="font-bold uppercase tracking-widest text-ink-soft">{t.order.name}</dt>
                    <dd className="mt-0.5 text-sm font-bold text-ink">{order.customer.name}</dd>
                  </div>
                  <div>
                    <dt className="font-bold uppercase tracking-widest text-ink-soft">{t.order.phone}</dt>
                    <dd className="mt-0.5 text-sm font-bold text-ink">{order.customer.phone}</dd>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-tang" />
                    <div>
                      <dt className="font-bold uppercase tracking-widest text-ink-soft">{t.order.address}</dt>
                      <dd className="mt-0.5 text-sm leading-relaxed text-ink">{order.customer.address}</dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="rounded-3xl bg-night p-5 text-cream shadow-xl">
                <h2 className="flex items-center gap-2 font-handlee text-xl text-sun">
                  <CreditCard size={17} /> {t.order.paymentTitle}
                </h2>
                <p className="mt-2 text-sm font-bold text-white">{t.order.paymentValue}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-cream/60">{t.cart.payNote}</p>
                <div className="mt-4 border-t border-white/10 pt-3">
                  <p className="flex items-center gap-2 text-[11px] font-bold text-cream/75">
                    <Truck size={14} className="text-sun" /> {t.order.deliveryValue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 rounded-full bg-tang px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
            >
              {t.order.continueShopping}
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <button
              type="button"
              onClick={reorder}
              className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 px-6 py-3.5 font-lato text-sm font-black uppercase tracking-widest text-ink-soft transition-all hover:border-tang hover:text-tang-dark"
            >
              <Repeat2 size={16} /> {t.orders.reorder}
            </button>
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 rounded-full border-2 border-ink/15 px-6 py-3.5 font-lato text-sm font-black uppercase tracking-widest text-ink-soft transition-all hover:border-tang hover:text-tang-dark"
            >
              {t.order.viewOrders}
            </Link>
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] font-semibold text-ink-soft">
            <CheckCircle2 size={13} className="text-leaf-dark" /> {t.cart.gstNote}
          </p>
        </div>
      </section>
    </>
  );
}
