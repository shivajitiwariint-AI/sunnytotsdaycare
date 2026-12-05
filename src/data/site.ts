// ─────────────────────────────────────────────────────────────
//  FABLE · Children Kindergarten — invariant (language-neutral) data
//  All user-facing copy lives in src/lib/dictionary.ts (en / hi).
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: "Sunrise Daycare",
  phone: "+91 97185 76341",
  phoneHref: "tel:+919718576341",
  email: "hello@sunrisedaycare.in",
  address: "House 70, Street 9, Om Sai Garden, Chipiyana Bujurg, Gautam Buddh Nagar",
  established: 2026,
};

export const NAV_LINKS = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
  { href: "/classes", key: "classes" },
  { href: "/fees", key: "fees" },
  { href: "/blog", key: "blog" },
  { href: "/shop", key: "shop" },
  { href: "/contact", key: "contact" },
] as const;
export type NavKey = (typeof NAV_LINKS)[number]["key"];

// ── Classes / age groups ──────────────────────────────────────
export type ClassGroup = {
  id: string;
  ratio: string;
  capacity: number;
  enrolled: number;
  tuitionInr: number;
  image: string;
  bar: string;   // colored header band
  soft: string;  // soft tint background
  text: string;  // dark accent text
  dot: string;   // progress dot
};

// Order MUST match classDetails in the dictionary (zipped by index).
export const CLASSES: ClassGroup[] = [
  { id: "little-lambs",    ratio: "1 : 3", capacity: 9,  enrolled: 7,  tuitionInr: 18000, image: "/images/class-lambs.jpg",    bar: "bg-grape", soft: "bg-grape-soft", text: "text-grape-dark", dot: "bg-grape" },
  { id: "shining-stars",   ratio: "1 : 4", capacity: 12, enrolled: 10, tuitionInr: 16000, image: "/images/class-stars.jpg",    bar: "bg-tang",  soft: "bg-tang-soft",  text: "text-tang-dark",  dot: "bg-tang" },
  { id: "rainbow-artists", ratio: "1 : 6", capacity: 15, enrolled: 12, tuitionInr: 13000, image: "/images/class-rainbows.jpg", bar: "bg-leaf",  soft: "bg-leaf-soft",  text: "text-leaf-dark",  dot: "bg-leaf" },
  { id: "little-explorers",ratio: "1 : 8", capacity: 18, enrolled: 14, tuitionInr: 12000, image: "/images/class-explorers.jpg",bar: "bg-sky",   soft: "bg-sky-soft",   text: "text-sky-dark",   dot: "bg-sky" },
];

// ── A day at Sunrise — colored tag dots ─────────────────────────
export type ScheduleTag = "care" | "learn" | "meal" | "outdoor" | "rest" | "art";

export const TAG_STYLES: Record<ScheduleTag, { dot: string }> = {
  care:    { dot: "bg-berry" },
  learn:   { dot: "bg-sky" },
  meal:    { dot: "bg-leaf" },
  outdoor: { dot: "bg-sun" },
  rest:    { dot: "bg-grape" },
  art:     { dot: "bg-tang" },
};

// ── Gallery (order MUST match gallery.captions in the dictionary) ──
export const GALLERY = [
  { src: "/images/park.jpg",         tall: false },
  { src: "/images/hero-paint.jpg",   tall: true  },
  { src: "/images/train.jpg",        tall: false },
  { src: "/images/classroom.jpg",    tall: false },
  { src: "/images/flowers.jpg",      tall: true  },
  { src: "/images/blocks-apple.jpg", tall: false },
  { src: "/images/hero-play.jpg",    tall: false },
];

// ── Testimonials (order MUST match testimonials.items in the dictionary) ──
export const TESTIMONIAL_META = [
  { initials: "SM", color: "bg-berry" },
  { initials: "DO", color: "bg-sky" },
  { initials: "PR", color: "bg-leaf" },
  { initials: "JA", color: "bg-grape" },
];

// ── Blog (order MUST match posts in the dictionary; joined by slug) ──
export type PostCategory = "News" | "Parenting Tips" | "Recipes";
export const POST_META: Array<{ slug: string; image: string; category: PostCategory }> = [
  { slug: "signs-your-child-is-ready-for-kindergarten", image: "/images/classroom.jpg",   category: "Parenting Tips" },
  { slug: "magic-of-messy-play",                          image: "/images/hero-paint.jpg",  category: "News" },
  { slug: "healthy-lunchboxes-kids-actually-eat",         image: "/images/blocks-apple.jpg", category: "Recipes" },
];

// ── Team (order MUST match team in the dictionary) ─────────────
export const TEAM = [
  { name: "Jyoti Chaudhari", initials: "JC", color: "bg-tang", years: "24 yrs" },
  { name: "Daniel Brooks", initials: "DB", color: "bg-sky",  years: "11 yrs" },
  { name: "Priya Nair",    initials: "PN", color: "bg-grape",years: "9 yrs" },
  { name: "Chloe Bennett", initials: "CB", color: "bg-leaf", years: "7 yrs" },
];

// ── Stats (values invariant, labels live in the dictionary) ─────
export const STATS = [{ value: "150+" }, { value: "4.9/5" }, { value: "28" }, { value: "9+" }];
