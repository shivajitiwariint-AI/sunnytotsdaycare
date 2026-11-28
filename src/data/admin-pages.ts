// Registry of every editable page + its bilingual content sections.
// Used by the admin "Pages" manager to render the CMS.

export type AdminSectionDef = { key: string; label: string; hint?: string };
export type AdminPageDef = {
  key: string;
  label: string;
  description: string;
  path: string | null;
  group: "website" | "flow" | "global";
  icon: string;
  sections: AdminSectionDef[];
};

export const CONTENT_PAGES: AdminPageDef[] = [
  {
    key: "home",
    label: "Home",
    description: "Hero slider, fees teaser, marquee copy and every section on the landing page.",
    path: "/",
    group: "website",
    icon: "Home",
    sections: [
      { key: "hero", label: "Hero slider", hint: "Slides, CTAs and trust badges" },
      { key: "slogan", label: "Brand slogan", hint: "“Big dreams start with small hands”" },
      { key: "welcome", label: "Welcome & founder", hint: "Story and checklist" },
      { key: "stats", label: "Stats band", hint: "Four outcome labels" },
      { key: "homeClasses", label: "Classes header", hint: "Landing-page classes section" },
      { key: "homeFees", label: "Fees header", hint: "Landing-page fee section" },
      { key: "features", label: "Why Sunrise", hint: "Six feature blurbs" },
      { key: "careFor", label: "We care for", hint: "Infants → after-school care age groups" },
      { key: "day", label: "A day at Sunrise", hint: "Timetable, meals and allergy notes" },
      { key: "gallery", label: "Gallery", hint: "Captions and lightbox labels" },
      { key: "testimonials", label: "Parent voices", hint: "Four testimonials" },
      { key: "news", label: "Blog header", hint: "“Stories From Our Classrooms”" },
      { key: "cta", label: "Enrol CTA band", hint: "Full-width enrolment banner" },
      { key: "newsletter", label: "Newsletter", hint: "Signup copy and errors" },
    ],
  },
  {
    key: "about",
    label: "About Us",
    description: "Story, founder note, values grid and team section.",
    path: "/about",
    group: "website",
    icon: "Smile",
    sections: [
      { key: "about", label: "Story & values", hint: "Intro, paragraphs, values and team headers" },
      { key: "team", label: "Team roles", hint: "Role and note for each educator" },
    ],
  },
  {
    key: "classes",
    label: "Classes",
    description: "Class cards, details pages, age groups and FAQs.",
    path: "/classes",
    group: "website",
    icon: "Blocks",
    sections: [
      { key: "classDetails", label: "Class profiles", hint: "Names, ages, blurbs and inclusions" },
      { key: "classCard", label: "Class cards", hint: "Labels on each classroom card" },
      { key: "classPage", label: "Class detail page", hint: "Tuition, ratio and FAQ headers" },
      { key: "faqs", label: "Parent FAQs", hint: "Four common questions" },
    ],
  },
  {
    key: "fees",
    label: "Fees",
    description: "Fee structure copy, inclusions, payment notes, FAQs and FAQs CTA.",
    path: "/fees",
    group: "website",
    icon: "IndianRupee",
    sections: [
      { key: "fees", label: "Fee structure", hint: "Headings, inclusions, payment points and FAQs" },
    ],
  },
  {
    key: "blog",
    label: "Blog",
    description: "Blog index labels. Individual articles are managed under Blog.",
    path: "/blog",
    group: "website",
    icon: "PenLine",
    sections: [
      { key: "blog", label: "Blog index", hint: "Filters, read time and navigation labels" },
    ],
  },
  {
    key: "shop",
    label: "Shop",
    description: "Catalogue copy, badges, stock states and the product detail page.",
    path: "/shop",
    group: "website",
    icon: "ShoppingBag",
    sections: [
      { key: "shop", label: "Catalogue & product pages", hint: "Filters, perks, stock copy and SKU label" },
    ],
  },
  {
    key: "contact",
    label: "Contact",
    description: "Enquiry form copy, directions and visit information.",
    path: "/contact",
    group: "website",
    icon: "Phone",
    sections: [
      { key: "contact", label: "Visit us", hint: "Address card, directions and getting there" },
      { key: "form", label: "Enquiry form", hint: "Fields, validation and success message" },
    ],
  },
  {
    key: "cart",
    label: "Cart",
    description: "Cart, coupon, delivery meter and order-history empty state.",
    path: "/cart",
    group: "flow",
    icon: "ShoppingCart",
    sections: [
      { key: "cart", label: "Cart page", hint: "Line items, summary, coupon and errors" },
    ],
  },
  {
    key: "checkout",
    label: "Checkout",
    description: "Checkout form, payment method copy and place-order errors.",
    path: "/checkout",
    group: "flow",
    icon: "CreditCard",
    sections: [
      { key: "checkout", label: "Checkout page", hint: "Contact form, payment copy and errors" },
    ],
  },
  {
    key: "order",
    label: "Order confirmation",
    description: "The success screen customers land on after placing an order.",
    path: null,
    group: "flow",
    icon: "BadgeCheck",
    sections: [
      { key: "order", label: "Confirmation page", hint: "Success message, payment and details" },
    ],
  },
  {
    key: "orders",
    label: "Order history",
    description: "The customer's device-local order history page.",
    path: "/orders",
    group: "flow",
    icon: "ClipboardList",
    sections: [
      { key: "orders", label: "Order history page", hint: "List, reorder and empty state" },
    ],
  },
  {
    key: "global",
    label: "Navigation & footer",
    description: "Nav labels, top bar, logo tagline, header labels, footer and 404 page.",
    path: null,
    group: "global",
    icon: "Globe",
    sections: [
      { key: "nav", label: "Navigation", hint: "Seven menu labels" },
      { key: "topbar", label: "Top bar", hint: "Opening hours" },
      { key: "logo", label: "Logo", hint: "Accessible name and tagline" },
      { key: "header", label: "Header controls", hint: "Menu, language toggle and nav label" },
      { key: "footer", label: "Footer", hint: "About line, headings and sign-off" },
      { key: "notFound", label: "404 page", hint: "Missing-page copy" },
    ],
  },
];

export const PAGE_GROUPS: { key: AdminPageDef["group"]; label: string }[] = [
  { key: "website", label: "Website pages" },
  { key: "flow", label: "Purchase flow" },
  { key: "global", label: "Global chrome" },
];

export function getContentPage(key: string): AdminPageDef | undefined {
  return CONTENT_PAGES.find((page) => page.key === key);
}
