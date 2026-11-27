// ─────────────────────────────────────────────────────────────
//  Locally-stored order history ("My Orders").
//  The database is the source of truth; this keeps a friendly
//  snapshot on the device so parents can revisit order details.
// ─────────────────────────────────────────────────────────────

export type StoredOrderItem = {
  slug: string;
  nameEn: string;
  nameHi: string;
  image: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

export type StoredOrder = {
  orderNumber: string;
  createdAt: string;
  customer: { name: string; phone: string; address: string };
  items: StoredOrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  coupon: string | null;
};

const KEY = "fable-orders";
const MAX_ORDERS = 25;

export function readOrders(): StoredOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredOrder[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (o) =>
        o &&
        typeof o.orderNumber === "string" &&
        typeof o.total === "number" &&
        Array.isArray(o.items),
    );
  } catch {
    return [];
  }
}

export function findOrder(orderNumber: string): StoredOrder | undefined {
  return readOrders().find((o) => o.orderNumber === orderNumber);
}

export function saveOrder(order: StoredOrder): void {
  if (typeof window === "undefined") return;
  try {
    const others = readOrders().filter((o) => o.orderNumber !== order.orderNumber);
    window.localStorage.setItem(KEY, JSON.stringify([order, ...others].slice(0, MAX_ORDERS)));
  } catch {
    // Storage can be unavailable in private mode — the order still exists in MySQL.
  }
}

export function clearOrders(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}
