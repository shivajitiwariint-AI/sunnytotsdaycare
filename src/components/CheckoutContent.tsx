"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, CheckCircle2, ChevronLeft, Loader2, MapPin, Phone,
  ShieldCheck, ShoppingBag, Smartphone, UserRound,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CartSummary from "@/components/CartSummary";
import { useLanguage } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { readOrders, saveOrder, type StoredOrder } from "@/lib/orders";
import { formatInr } from "@/data/products";
import { SHOP } from "@/data/shop";

const field =
  "w-full rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-tang focus:ring-4 focus:ring-tang/15";
const errCls = "mt-1.5 text-xs font-bold text-berry-dark";

export default function CheckoutContent() {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const { lines, subtotal, discount, deliveryFee, total, coupon, clear, productOf, hydrated } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string }>({});
  const [placing, setPlacing] = useState(false);
  const [orderFailed, setOrderFailed] = useState(false);

  // Gently prefill from the last order placed on this device.
  useEffect(() => {
    const last = readOrders()[0];
    if (!last) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage prefill must run after mount
    setName((v) => v || last.customer.name);
     
    setPhone((v) => v || last.customer.phone);
     
    setAddress((v) => v || last.customer.address);
  }, []);

  const placeOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: typeof errors = {};
    const cleanPhone = phone.replace(/[\s-]/g, "").replace(/^\+91/, "");
    if (name.trim().length < 2) next.name = t.checkout.errName;
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) next.phone = t.checkout.errPhone;
    if (address.trim().length < 10) next.address = t.checkout.errAddress;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setPlacing(true);
    setOrderFailed(false);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: name.trim(), phone: cleanPhone, address: address.trim() },
          items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
          coupon: coupon ? SHOP.couponCode : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "failed");

      const snapshotItems = lines.flatMap((line) => {
        const product = productOf(line.slug);
        if (!product) return [];
        return [{
          slug: product.slug,
          nameEn: product.nameEn,
          nameHi: product.nameHi,
          image: product.image,
          qty: line.qty,
          unitPrice: product.priceInr,
          lineTotal: product.priceInr * line.qty,
        }];
      });

      const snapshot: StoredOrder = {
        orderNumber: data.orderNumber,
        createdAt: data.createdAt ?? new Date().toISOString(),
        customer: { name: name.trim(), phone: cleanPhone, address: address.trim() },
        items: snapshotItems,
        subtotal: data.subtotal ?? subtotal,
        discount: data.discount ?? discount,
        deliveryFee: data.deliveryFee ?? deliveryFee,
        total: data.total ?? total,
        coupon: coupon ? SHOP.couponCode : null,
      };

      saveOrder(snapshot);
      clear();
      router.push(`/order/${encodeURIComponent(data.orderNumber)}`);
    } catch {
      setOrderFailed(true);
      setPlacing(false);
    }
  };

  // ── loading / empty guards ─────────────────────────────────
  if (!hydrated) {
    return (
      <>
        <PageHeader kicker={t.checkout.kicker} title={t.checkout.title} crumb={t.checkout.crumb} />
        <section className="bg-paper py-12">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2" aria-hidden="true">
            <div className="h-[520px] animate-pulse rounded-3xl bg-ink/5" />
            <div className="h-96 animate-pulse rounded-3xl bg-ink/5" />
          </div>
        </section>
      </>
    );
  }

  if (lines.length === 0) {
    return (
      <>
        <PageHeader kicker={t.checkout.kicker} title={t.checkout.title} crumb={t.checkout.crumb} />
        <section className="bg-paper">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-6 px-4 py-20 text-center">
            <span className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-sun-soft text-tang">
              <ShoppingBag size={46} strokeWidth={1.6} />
            </span>
            <p className="font-lato text-xl font-black text-ink">{t.checkout.empty}</p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-tang px-7 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/30 transition-all hover:-translate-y-0.5 hover:bg-tang-dark"
            >
              {t.checkout.emptyCta} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader kicker={t.checkout.kicker} title={t.checkout.title} crumb={t.checkout.crumb} />

      <section className="bg-paper py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mx-auto mb-8 max-w-xl text-center text-sm leading-relaxed text-ink-soft">{t.checkout.sub}</p>

          <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            {/* form */}
            <form id="checkout-form" onSubmit={placeOrder} noValidate className="space-y-5">
              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-7">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-tang-soft text-tang-dark">
                    <UserRound size={20} />
                  </span>
                  <div>
                    <h2 className="font-lato text-lg font-black text-ink">{t.checkout.contactTitle}</h2>
                    <p className="text-[11px] text-ink-soft">{t.checkout.contactNote}</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="checkout-name" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">
                      {t.checkout.nameLabel}
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                      className={field}
                      placeholder={t.checkout.namePlaceholder}
                      aria-invalid={!!errors.name}
                    />
                    {errors.name && <p className={errCls}>{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">
                      {t.checkout.phoneLabel}
                    </label>
                    <div className="relative">
                      <Phone size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
                      <input
                        id="checkout-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => { setPhone(e.target.value); setErrors((p) => ({ ...p, phone: undefined })); }}
                        className={`${field} pl-10`}
                        placeholder={t.checkout.phonePlaceholder}
                        aria-invalid={!!errors.phone}
                      />
                    </div>
                    {errors.phone && <p className={errCls}>{errors.phone}</p>}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-7">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-soft text-sky-dark">
                    <MapPin size={20} />
                  </span>
                  <h2 className="font-lato text-lg font-black text-ink">{t.checkout.deliveryTitle}</h2>
                </div>
                <div className="mt-5">
                  <label htmlFor="checkout-address" className="mb-1.5 block text-[11px] font-black uppercase tracking-widest text-ink-soft">
                    {t.checkout.addressLabel}
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={4}
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => { setAddress(e.target.value); setErrors((p) => ({ ...p, address: undefined })); }}
                    className={field}
                    placeholder={t.checkout.addressPlaceholder}
                    aria-invalid={!!errors.address}
                  />
                  {errors.address && <p className={errCls}>{errors.address}</p>}
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-7">
                <h2 className="font-lato text-lg font-black text-ink">{t.checkout.paymentTitle}</h2>
                <div className="mt-4 flex items-start gap-4 rounded-2xl border-2 border-leaf bg-leaf-soft/60 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leaf text-white">
                    <CheckCircle2 size={22} />
                  </span>
                  <div>
                    <p className="flex flex-wrap items-center gap-2 font-lato text-sm font-black text-ink">
                      {t.checkout.cod}
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-leaf-dark">
                        <Smartphone size={11} /> UPI
                      </span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">{t.checkout.codNote}</p>
                  </div>
                </div>
                <p className="mt-3 flex items-start gap-2 text-[11px] font-semibold text-ink-soft">
                  <ShieldCheck size={14} className="mt-0.5 shrink-0 text-leaf-dark" /> {t.checkout.secure}
                </p>
              </div>

              {orderFailed && (
                <p role="alert" className="rounded-2xl bg-berry-soft px-4 py-3 text-xs font-bold text-berry-dark">
                  {t.checkout.orderFailed}
                </p>
              )}

              <Link
                href="/cart"
                className="inline-flex items-center gap-1.5 font-lato text-xs font-black uppercase tracking-widest text-ink-soft transition-colors hover:text-tang-dark lg:hidden"
              >
                <ChevronLeft size={15} /> {t.checkout.changeCart}
              </Link>
            </form>

            {/* summary */}
            <div className="lg:sticky lg:top-28">
              <div className="mb-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5">
                <div className="flex items-center justify-between">
                  <h2 className="font-lato text-sm font-black text-ink">{t.checkout.summaryTitle}</h2>
                  <Link href="/cart" className="text-[10px] font-black uppercase tracking-widest text-tang-dark hover:text-tang">
                    {t.checkout.changeCart}
                  </Link>
                </div>
                <ul className="mt-3 divide-y divide-ink/5">
                  {lines.map((line) => {
                    const product = productOf(line.slug);
                    if (!product) return null;
                    const name = lang === "hi" ? product.nameHi : product.nameEn;
                    return (
                      <li key={line.slug} className="flex items-center gap-3 py-2.5">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-cream">
                          <Image src={product.image} alt={name} fill sizes="48px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-black text-ink">{name}</p>
                          <p className="text-[10px] font-bold text-ink-soft">× {line.qty}</p>
                        </div>
                        <p className="text-xs font-black tabular-nums text-ink">{formatInr(product.priceInr * line.qty)}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <CartSummary>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={placing}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-tang px-6 py-4 font-lato text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-tang/25 transition-all hover:-translate-y-0.5 hover:bg-tang-dark disabled:cursor-wait disabled:opacity-70"
                >
                  {placing ? (
                    <>{t.checkout.processing} <Loader2 size={17} className="animate-spin" /></>
                  ) : (
                    <>{t.checkout.placeOrder} <ArrowRight size={17} strokeWidth={2.6} /></>
                  )}
                </button>
                <p className="mt-3 text-center text-[10px] font-semibold leading-relaxed text-cream/60">
                  {t.checkout.payNote}
                </p>
              </CartSummary>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
