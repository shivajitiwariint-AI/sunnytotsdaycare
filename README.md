# Sunrise Daycare — Children Kindergarten & Daycare (Next.js)

A bright, playful **kindergarten / child-care website** built with **Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4** — an original re-implementation inspired by the *"Sunrise — Children Kindergarten WordPress Theme"* demo (QuanticaLabs). Fully **bilingual (English + हिंदी)**, with an **online shop**, a **MySQL-backed CMS admin panel**, a **fees/price list**, and a **MySQL-backed** admissions pipeline. All code is original; no proprietary Sunrise/QuanticaLabs assets are included.

**Brand slogan:** *Big dreams start with small hands.* (बड़े सपने छोटे हाथों से शुरू होते हैं।)

## Quick start

```bash
npm install
npm run dev      # development server → http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint
```

## Routes

### Public site

| Route | Description |
| --- | --- |
| `/` | Home — 4-slide hero (full-width, Ken Burns, rectangular progress tabs), welcome + founder, stats band, **brand manifesto "Big dreams start with small hands."**, classes grid, price-list teaser, marquee, "A Day at Sunrise" timetable + chef's menu, gallery, testimonials, latest blog posts, enrolment CTA, newsletter |
| `/about` | Story, values, team |
| `/classes` | Class details + parent FAQ accordion |
| `/fees` | Full 2026–27 fee structure — admission ₹25,000 (one-time), tuition per class (Little Lambs ₹18,000 → Little Explorers ₹12,000 / mo), transport ₹2,500/mo, uniform kit ₹3,500, meals included, 10% sibling discount |
| `/blog`, `/blog/[slug]` | Article index (filterable) + full bilingual articles |
| `/shop`, `/shop/[slug]` | Catalogue + detail pages (live from MySQL), related products |
| `/cart`, `/checkout`, `/order/[orderNumber]`, `/orders` | Cart → checkout → confirmation → order history (localStorage snapshots; MySQL is the source of truth) |
| `/contact` | Tour-request form + illustrated SVG map |
| `404` | Custom not-found |

### Admin panel (`/admin`)

A self-contained back office for managing **every page, product, order and enquirie** on the site — no code changes required.

| Route | Purpose |
| --- | --- |
| `/admin/login` | Sign-in (env-configured credentials) |
| `/admin` | Dashboard — revenue, orders, enquiries, subscribers, low-stock, 7-day chart, best sellers |
| `/admin/orders`, `/admin/orders/[id]` | Order list (search + status filter + pagination), detail with fulfilment stepper, status + admin note, print slip |
| `/admin/products`, `/admin/products/new`, `/admin/products/[id]` | Full catalogue management (bilingual copy, category, price, stock, badges) |
| `/admin/pages`, `/admin/pages/[page]` | **CMS** — edit every page's copy in EN + HI side-by-side, with reset-to-default |
| `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]` | Articles with live preview, published/draft, category, cover image |
| `/admin/fees` | Edit the whole 2026–27 fee structure (tuition per class, admission, transport, uniform, sibling discount) — live everywhere |
| `/admin/messages` | Contact-form enquiries inbox (new / read / replied) |
| `/admin/subscribers` | Newsletter list + CSV export |
| `/admin/settings` | Brand, hours, announcement ribbon (with dismiss), socials, SEO |

**Default demo credentials** (change via `.env.local`): `admin@sunrisedaycare.local` / `fable-admin`.

## 🌐 Bilingual (English / हिंदी)

Header contains an **EN ⇄ हिं** globe toggle. The entire UI, and all long-form content, lives in `src/lib/dictionary.ts` and switches instantly; the choice persists in `localStorage` and can be deep-linked with `?lang=hi`. Devanagari renders with Baloo 2 / Kalam; Latin copy uses Lato / Handlee.

## 🗄️ Admin-editable content (CMS)

The public site merges the bundled dictionary with **overrides stored in MySQL** (`page_content`, tagged `site-content`, cached with `cacheLife("max")`). Admin edits via `/admin/pages/*` are revalidated **instantly** (`updateTag`) — no rebuild or restart. Each section can be individually reset to the bundled original copy.

- **Settings** (`site_settings` table, tag `site-settings`): brand, phone, email, address, hours, announcement ribbon, socials, SEO — used by the top bar, header, footer, contact page, map, fees and the SEO metadata.
- **Fees**: edited on `/admin/fees`, consumed by the home teaser, `/fees`, class grid and class pages via `tuitionFor()`.
- **Blog** (`blog_posts` table, tag `blog-posts`): `/admin/blog` manages articles; public blog falls back to the bundled starter posts if the table is empty.

## 🗄️ MySQL database (XAMPP / phpMyAdmin)

The shop catalog, orders, contact enquiries, newsletter subscribers, CMS copy, site settings and blog posts are stored in MySQL. This project was built against a portable XAMPP at `D:\PHP` (MariaDB on :3306, phpMyAdmin at `http://localhost/phpmyadmin/index.php`, root login with empty password). It works with any local MySQL/MariaDB — just point `.env.local` at it.

### Setup

1. **Start MySQL** (and Apache if you want phpMyAdmin).
2. **Create & seed the database** — either import `database/schema.sql` in phpMyAdmin, or run:
   ```bash
   node scripts/seed-db.mjs
   ```
   This creates `fable_kindergarten`, all tables, and inserts the 8-product demo catalogue (and starter blog articles). Re-running drops and recreates the demo tables — don't do it once real orders exist.
3. **Environment** — copy `.env.example` to `.env.local`:
   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=fable_kindergarten

   # Admin panel
   ADMIN_EMAIL=admin@sunrisedaycare.local
   ADMIN_PASSWORD=fable-admin
   ADMIN_SESSION_SECRET=replace-with-a-long-random-string
   # COOKIE_SECURE=true    # only behind HTTPS
   ```

### Tables

| Table | Purpose |
| --- | --- |
| `products` | Shop catalogue (EN/HI names & descriptions, badges, price, stock) |
| `orders` / `order_items` | Orders from checkout (coupon, delivery fee, status, admin note) |
| `contact_messages` | Tour / admissions enquiries (+ `status`: new / read / replied) |
| `newsletter_subscribers` | Newsletter signups |
| `page_content` | CMS overrides per page + section + locale (EN/HI) |
| `site_settings` | Brand, contact, announcement ribbon, socials, SEO, fees |
| `blog_posts` | Managed articles (bilingual, published/draft) |

Missing CMS tables are created automatically on first use (`src/lib/admin-schema.ts`), and `orders.admin_note`, `orders.status='cancelled'`, and `contact_messages.status` are added idempotently for older databases.

### Behaviour when the DB is offline

- `/shop` still works from the bundled seed in `src/data/products.ts`.
- The blog falls back to bundled starter articles.
- Public copy falls back to the bundled dictionary.
- `/api/orders`, `/api/contact`, `/api/newsletter` return a friendly `503`.
- Admin pages show a "Start XAMPP MySQL" banner instead of crashing.
- `/admin` itself stays reachable (sign-in is env-based).

**Cash/UPI on delivery or pickup** — no payment gateway. Coupon `FABLE10` = 10% off. Delivery fee ₹49, **free above ₹999**.

### API routes

| Endpoint | Action |
| --- | --- |
| `POST /api/orders` | Validates customer + items, re-prices from MySQL, 10% coupon, free delivery ≥ ₹999, transaction-inserted `orders` + `order_items` |
| `POST /api/contact` | Saves the enquiry to `contact_messages` |
| `POST /api/newsletter` | Adds the email to `newsletter_subscribers` |

### Admin auth & proxy

A `src/proxy.ts` gate (Next 16 "Proxy", Node runtime) redirects all unauthenticated `/admin/*` requests to `/admin/login` **before any page code runs** — no protected markup is streamed to visitors. Sessions are HMAC-signed httpOnly cookies (`fable_admin`, 8h), verified in `src/lib/admin-session.ts`; the panel layout re-checks too (defence in depth), and every server action calls `requireAdmin()`.

## Theme highlights

- Full-bleed hero slider with Ken Burns photography, crayon squiggle doodles, dashed storybook frame, rectangular progress tabs + counter + swipe (Sunrise-style)
- The **Sunrise Promise** manifesto — "Big dreams start with small hands." — as a 4th hero slide and a full-width homepage section
- 4th slide showcases the brand slogan over Sunrise's garden photography
- Hand-lettered "Handlee"/"Kalam" kickers + chunky Lato/Baloo headlines on a polka-dot cream canvas
- `@theme` design tokens in `src/app/globals.css`: tang, sun, leaf, grape, sky, berry, fable
- Fully responsive, keyboard-accessible tabs/lightbox/accordion, reduced-motion-friendly animation
- Admin panel in the same brand language — dark sidebar, sun-yellow accents

## Project structure

```
src/
  app/
    (site)/              # public routes (home, about, classes, fees, blog, shop,
                         # cart, checkout, orders, contact, not-found) + site layout
    admin/
      login/             # sign-in screen
      (panel)/           # guarded panel (dashboard, orders, products, pages, blog,
                         # fees, messages, subscribers, settings)
    api/                 # orders | contact | newsletter
    proxy.ts             # /admin gate (runs before rendering)
  components/            # public components (Header, Hero, HomeContent, FeesTable, …)
  components/admin/      # admin shell + editors (ContentEditor, ProductForm, …)
  lib/                   # i18n, dictionary (en/hi), cart, db, products, content,
                         # settings, merge, blog, admin-data/write/auth/session
  data/                  # site.ts, products.ts, fees.ts, settings.ts, images.ts, admin-pages.ts
database/schema.sql      # CREATE DATABASE + all tables + demo seed (phpMyAdmin import)
scripts/seed-db.mjs      # one-shot local DB setup
```

## Credits

- Design direction inspired by the *Sunrise — Children Kindergarten WordPress Theme* demo (QuanticaLabs). This is an **independent re-creation for educational/demo purposes**, not an official QuanticaLabs product and not for resale.
- Photos: [Unsplash](https://unsplash.com/) (free license), bundled locally in `public/images/`.
- Fonts: Lato, Baloo 2, Handlee, Kalam via `next/font/google` (self-hosted).
- Icons: [lucide-react](https://lucide.dev/).
