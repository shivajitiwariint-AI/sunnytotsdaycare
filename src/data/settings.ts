// ─────────────────────────────────────────────────────────────
//  Sunrise — editable site settings
//  Defaults mirror the original hard-coded site data; the admin
//  panel can override any of these values in MySQL (site_settings).
// ─────────────────────────────────────────────────────────────

import { CLASSES, SITE } from "@/data/site";
import { FEES } from "@/data/fees";

export type LocalisedText = { en: string; hi: string };

export type FeeSettings = {
  admissionInr: number;
  transportInr: number;
  uniformInr: number;
  siblingDiscountPct: number;
  /** Monthly tuition keyed by class id (little-lambs … little-explorers). */
  tuition: Record<string, number>;
};

export type SiteSettings = {
  name: string;
  tagline: LocalisedText;
  phone: string;
  email: string;
  address: string;
  established: number;
  hours: LocalisedText;
  announcement: LocalisedText & { href: string; enabled: boolean };
  social: {
    facebook: string;
    instagram: string;
    youtube: string;
    twitter: string;
  };
  fees: FeeSettings;
  seo: { title: string; description: string };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  name: "Sunrise Daycare",
  tagline: { en: "Where Little Stars Rise", hi: "जहाँ छोटे सितारे उगते हैं" },
  phone: SITE.phone,
  email: SITE.email,
  address: SITE.address,
  established: SITE.established,
  hours: {
    en: "Mon – Fri · 7:00 AM – 6:00 PM",
    hi: "सोम – शुक्र · सुबह 7:00 – शाम 6:00",
  },
  announcement: {
    en: "Admissions open for 2026–27 · Book a free campus tour",
    hi: "2026–27 के लिए प्रवेश खुले हैं · निःशुल्क कैंपस टूर बुक करें",
    href: "/contact",
    enabled: false,
  },
  social: {
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
    twitter: "https://twitter.com/",
  },
  fees: {
    admissionInr: FEES.admissionInr,
    transportInr: FEES.transportInr,
    uniformInr: FEES.uniformInr,
    siblingDiscountPct: FEES.siblingDiscountPct,
    tuition: Object.fromEntries(CLASSES.map((c) => [c.id, c.tuitionInr])),
  },
  seo: {
    title: "Sunrise Daycare — Play-Based Kindergarten & Daycare in Bengaluru",
    description:
      "Sunrise Daycare is a joyful, play-based kindergarten and daycare for children aged 12 months to 5 years in Koramangala, Bengaluru. Small classes, certified teachers, fresh homemade meals, outdoor adventures and a home away from home.",
  },
};

/** `tel:` link that survives spaces, dashes and a leading +91. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Monthly tuition for a class, falling back to the bundled value. */
export function tuitionFor(settings: SiteSettings, classId: string, fallback: number): number {
  const value = Number(settings.fees.tuition[classId]);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}
