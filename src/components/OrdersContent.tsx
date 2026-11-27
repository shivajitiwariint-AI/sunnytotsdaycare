"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, CalendarDays, Check, History, PackageCheck, Repeat2, ShoppingBag, Trash2,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { clearOrders, readOrders, type StoredOrder } from "@/lib/orders";
import { formatInr } from "@/data/products";

function formatDate(iso: string, lang: "en" | "hi") {
  return new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function OrdersContent() {
  const { t, lang } = useLanguage();
  const { add } = useCart();
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [reordered, setReordered] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage order history must hydrate after mount
    setOrders(readOrders());
     
    setLoaded(true);
  }, []);

  const reorder = (order: StoredOrder) => {
    for (const item of order.items) add(item.slug, item.qty);
    setReordered(order.orderNumber);
    window.setTimeout(() => setReordered((cur) => (cur === order.orderNumber ? null : cur)), 2000);
  };

  const clear = () => {
    clearOrders();
    setOrders([]);
  };

  return (
    <>
      <PageHeader kicker={t.orders.kicker} title={t.orders.title} crumb={t.orders.crumb} />

      <section className="bg-paper py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="mx-auto mb-8 max-w-xl text-center text-sm leading-relaxed text-ink-soft">{t.orders.sub}</p>

          {!loaded && (
            <div className="space-y-4" aria-hidden="true">
              {[0, 1].map((i) => <div key={i} className="h-40 animate-pulse rounded-3xl bg-ink/5" />)}
            </div>
          )}

          {loaded && orders.length === 0 && (
            <div className="mx-auto flex max-w-lg flex-col items-center gap-5 rounded-[2rem] bg-white px-6 py-16 text-center shadow-sm ring-1 ring-ink/5">
              <span className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-sun-soft text-tang">
                <History size={44} strokeWidth={1.6} />
              </span>
              <p className="font-lato text-lg font-black text-ink">{t.orders.empty}</p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-tang px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
              >
                {t.orders.emptyCta} <ArrowRight size={17} />
              </Link>
            </div>
          )}

          {loaded && orders.length > 0 && (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 font-lato text-sm font-black text-ink">
                  <PackageCheck size={18} className="text-leaf-dark" />
                  {orders.length} {orders.length === 1 ? t.orders.singular : t.orders.plural}
                </p>
                <button
                  type="button"
                  onClick={clear}
                  className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-berry-dark transition-colors hover:text-berry"
                >
                  <Trash2 size={13} /> {t.orders.clearHistory}
                </button>
              </div>

              <ul className="space-y-4">
                {orders.map((order) => {
                  const names = order.items.map((item) => (lang === "hi" ? item.nameHi : item.nameEn));
                  const preview = order.items.slice(0, 4);
                  return (
                    <li
                      key={order.orderNumber}
                      className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-ink/5 transition-all hover:shadow-lg"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 bg-paper px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Link href={`/order/${order.orderNumber}`} className="font-lato text-sm font-black text-ink transition-colors hover:text-tang-dark">
                            {order.orderNumber}
                          </Link>
                          <span className="inline-flex items-center gap-1 rounded-full bg-leaf-soft px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-leaf-dark">
                            <Check size={10} strokeWidth={3} /> {t.orders.status}
                          </span>
                        </div>
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink-soft">
                          <CalendarDays size={13} /> {t.orders.placedOn} {formatDate(order.createdAt, lang)}
                        </p>
                      </div>

                      <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                        <div className="flex items-center gap-3">
                          <div className="flex -space-x-3">
                            {preview.map((item) => (
                              <div key={item.slug} className="relative h-12 w-12 overflow-hidden rounded-xl border-2 border-white bg-cream shadow-sm">
                                <Image src={item.image} alt={lang === "hi" ? item.nameHi : item.nameEn} fill sizes="48px" className="object-cover" />
                              </div>
                            ))}
                            {order.items.length > 4 && (
                              <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white bg-cream text-[10px] font-black text-ink-soft shadow-sm">
                                +{order.items.length - 4}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-xs font-bold text-ink">{names.join(", ")}</p>
                            <p className="mt-0.5 text-[11px] font-semibold text-ink-soft">
                              {t.orders.items.replace("{count}", String(order.items.reduce((n, i) => n + i.qty, 0)))}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                          <div className="text-right">
                            <p className="text-[9px] font-black uppercase tracking-widest text-ink-soft">{t.orders.total}</p>
                            <p className="font-lato text-lg font-black tabular-nums text-tang-dark">{formatInr(order.total)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/order/${order.orderNumber}`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-night px-4 py-2.5 font-lato text-[10px] font-black uppercase tracking-widest text-sun transition-colors hover:bg-night-soft"
                            >
                              {t.orders.viewOrder} <ArrowRight size={13} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => reorder(order)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-lato text-[10px] font-black uppercase tracking-widest transition-colors ${
                                reordered === order.orderNumber
                                  ? "bg-leaf text-white"
                                  : "bg-tang-soft text-tang-dark hover:bg-tang hover:text-white"
                              }`}
                            >
                              {reordered === order.orderNumber ? (
                                <><Check size={13} strokeWidth={3} /> {t.orders.reordered}</>
                              ) : (
                                <><Repeat2 size={13} /> {t.orders.reorder}</>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 flex justify-center">
                <Link
                  href="/shop"
                  className="group inline-flex items-center gap-2 font-lato text-xs font-black uppercase tracking-widest text-tang-dark transition-colors hover:text-tang"
                >
                  <ShoppingBag size={15} /> {t.orders.emptyCta}
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
