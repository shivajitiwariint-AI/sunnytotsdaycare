// ─────────────────────────────────────────────────────────────
//  FABLE · Fee & price list — 2026–27
//  Amounts are invariant; labels and notes live in the dictionary.
// ─────────────────────────────────────────────────────────────

import { CLASSES } from "@/data/site";

export const FEES = {
  /** One-time, non-refundable admission & registration fee. */
  admissionInr: 25000,
  /** Optional door-to-door bus, per month (both ways). */
  transportInr: 2500,
  /** One-time uniform kit: 2 sets + sports tee. */
  uniformInr: 3500,
  /** Second-child discount on monthly tuition. */
  siblingDiscountPct: 10,
} as const;

export type FeeRow = {
  classId: string;
  tuitionInr: number;
  quarterlyInr: number;
};

/** Derived from CLASSES so class pages and the price list never disagree. */
export const FEE_ROWS: FeeRow[] = CLASSES.map((cls) => ({
  classId: cls.id,
  tuitionInr: cls.tuitionInr,
  quarterlyInr: cls.tuitionInr * 3,
}));
