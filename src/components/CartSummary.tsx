"use client";

import { useState, type ReactNode } from "react";
import { ShieldCheck, Tag, Truck, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLanguage } from "@/lib/i18n";
import { SHOP } from "@/data/shop";
import { formatInr } from "@/data/products";

type CartSummaryProps = {
  /** Show the coupon input (cart page). Checkout shows the discount read-only. */
  editableCoupon?: boolean;
  children?: ReactNode;
};

/** Dark totals panel shared by the cart and checkout pages. */
export default function CartSummary({ editableCoupon = false, children }: CartSummaryProps) {
  const { t } = useLanguage();
  const {
    count, subtotal, discount, deliveryFee, total, coupon, applyCoupon, removeCoupon,
  } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  const submitCoupon = () => {
    if (!code.trim()) return;
    const ok = applyCoupon(code);
    setError(!ok);
    if (ok) setCode("");
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-night text-cream shadow-xl shadow-night/20">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
        <h2 className="font-handlee text-2xl text-sun">{t.cart.summary}</h2>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-cream/75">
          {t.checkout.itemCount.replace("{count}", String(count))}
        </span>
      </div>

      <dl className="space-y-2.5 px-6 py-5 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-cream/75">{t.cart.subtotal}</dt>
          <dd className="font-bold tabular-nums">{formatInr(subtotal)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-cream/75">{t.cart.delivery}</dt>
          <dd className="font-bold tabular-nums">
            {deliveryFee === 0 ? <span className="text-leaf">{t.cart.free}</span> : formatInr(deliveryFee)}
          </dd>
        </div>
        {coupon && (
          <div className="flex items-center justify-between text-leaf">
            <dt className="flex items-center gap-1.5">
              {t.cart.discount} <span className="rounded bg-leaf/15 px-1.5 py-0.5 text-[10px] font-black">{SHOP.couponCode}</span>
            </dt>
            <dd className="flex items-center gap-2 font-bold tabular-nums">
              −{formatInr(discount)}
              {editableCoupon && (
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label={t.cart.removeCoupon}
                  className="rounded-full p-0.5 transition-colors hover:bg-white/10"
                >
                  <X size={14} />
                </button>
              )}
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-white/10 pt-3">
          <dt className="font-lato text-base font-black text-white">{t.cart.totalLabel}</dt>
          <dd className="font-lato text-2xl font-black tabular-nums text-sun">{formatInr(total)}</dd>
        </div>
      </dl>

      {editableCoupon && !coupon && (
        <div className="px-6 pb-5">
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="coupon">{t.cart.couponPlaceholder}</label>
            <div className="flex flex-1 items-center gap-2 rounded-2xl bg-white/10 px-4 ring-1 ring-white/10 transition focus-within:ring-2 focus-within:ring-sun">
              <Tag size={16} className="shrink-0 text-sun/80" />
              <input
                id="coupon"
                value={code}
                onChange={(e) => { setCode(e.target.value); setError(false); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submitCoupon(); } }}
                placeholder={t.cart.couponPlaceholder}
                className="w-full bg-transparent py-3 text-sm font-bold uppercase tracking-wider text-white outline-none placeholder:font-normal placeholder:normal-case placeholder:text-cream/40"
              />
            </div>
            <button
              type="button"
              onClick={submitCoupon}
              className="rounded-2xl bg-sun px-4 font-lato text-xs font-black uppercase tracking-widest text-night transition-colors hover:bg-yellow-300"
            >
              {t.cart.apply}
            </button>
          </div>
          {error && <p className="mt-2 text-[11px] font-bold text-berry">{t.cart.couponInvalid}</p>}
        </div>
      )}

      {coupon && (
        <p className="px-6 pb-5 text-[11px] font-bold text-leaf">
          {t.cart.couponApplied}
        </p>
      )}

      <div className="space-y-2 border-t border-white/10 px-6 py-4 text-[11px] font-semibold text-cream/65">
        <p className="flex items-start gap-2">
          <Truck size={14} className="mt-0.5 shrink-0 text-sun" /> {t.cart.freeAboveNote}
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-leaf" /> {t.cart.secureNote}
        </p>
      </div>

      {children && <div className="border-t border-white/10 px-6 py-5">{children}</div>}
    </div>
  );
}
