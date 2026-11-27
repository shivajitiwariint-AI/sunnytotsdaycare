"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PRODUCTS, type Product } from "@/data/products";
import { SHOP } from "@/data/shop";

export type CartLine = { slug: string; qty: number };

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  coupon: boolean;
  add: (slug: string, qty?: number) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  productOf: (slug: string) => Product | undefined;
  hydrated: boolean;
};

const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = "fable-cart";
const COUPON_KEY = "fable-coupon";

function readStoredCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l) => l && typeof l.slug === "string" && Number.isInteger(l.qty) && l.qty > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [coupon, setCoupon] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cart state must hydrate from localStorage after mount
    setLines(readStoredCart());
    try {
       
      setCoupon(window.localStorage.getItem(COUPON_KEY) === SHOP.couponCode);
    } catch {
      setCoupon(false);
    }
     
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (coupon) window.localStorage.setItem(COUPON_KEY, SHOP.couponCode);
    else window.localStorage.removeItem(COUPON_KEY);
  }, [coupon, hydrated]);

  const add = useCallback((slug: string, qty = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.slug === slug);
      if (existing) {
        return prev.map((l) =>
          l.slug === slug ? { ...l, qty: Math.min(99, l.qty + qty) } : l,
        );
      }
      return [...prev, { slug, qty: Math.min(99, qty) }];
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setLines((prev) => prev.filter((l) => l.slug !== slug));
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setLines((prev) => {
      if (qty <= 0) return prev.filter((l) => l.slug !== slug);
      return prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(99, qty) } : l));
    });
  }, []);

  const removeCoupon = useCallback(() => setCoupon(false), []);

  const clear = useCallback(() => {
    setLines([]);
    setCoupon(false);
  }, []);

  const applyCoupon = useCallback((code: string) => {
    const ok = code.trim().toUpperCase() === SHOP.couponCode;
    setCoupon(ok);
    return ok;
  }, []);

  const productOf = useCallback(
    (slug: string) => PRODUCTS.find((p) => p.slug === slug),
    [],
  );

  const { count, subtotal, discount, deliveryFee, total } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const line of lines) {
      const product = PRODUCTS.find((p) => p.slug === line.slug);
      if (!product) continue;
      count += line.qty;
      subtotal += product.priceInr * line.qty;
    }
    const discount = coupon ? Math.round(subtotal * SHOP.couponRate) : 0;
    const deliveryFee =
      lines.length === 0 || subtotal >= SHOP.freeDeliveryAbove ? 0 : SHOP.deliveryFee;
    return { count, subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
  }, [lines, coupon]);

  return (
    <CartContext.Provider
      value={{
        lines,
        count,
        subtotal,
        discount,
        deliveryFee,
        total,
        coupon,
        add,
        remove,
        setQty,
        clear,
        applyCoupon,
        removeCoupon,
        productOf,
        hydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
