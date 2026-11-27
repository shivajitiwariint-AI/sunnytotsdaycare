// ─────────────────────────────────────────────────────────────
//  Shared shop constants — used by the cart, checkout and API.
//  Keeping one source of truth prevents client/server drift.
// ─────────────────────────────────────────────────────────────

export const SHOP = {
  freeDeliveryAbove: 999,
  deliveryFee: 49,
  couponCode: "FABLE10",
  couponRate: 0.1,
} as const;
