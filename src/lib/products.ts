import "server-only";
import { connection } from "next/server";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { PRODUCTS, type Product, type ProductCategory } from "@/data/products";
import { logDbFallback } from "@/lib/db-fallback";

type DbRow = RowDataPacket & {
  id: number;
  slug: string;
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  category: ProductCategory;
  price_inr: string | number;
  stock: number;
  image: string;
  badge_en: string | null;
  badge_hi: string | null;
};

function rowToProduct(row: DbRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    nameEn: row.name_en,
    nameHi: row.name_hi,
    descriptionEn: row.description_en,
    descriptionHi: row.description_hi,
    category: row.category,
    priceInr: Number(row.price_inr),
    stock: row.stock,
    image: row.image,
    badgeEn: row.badge_en,
    badgeHi: row.badge_hi,
  };
}

const SELECT_BASE =
  "SELECT id, slug, name_en, name_hi, description_en, description_hi, category, price_inr, stock, image, badge_en, badge_hi FROM products";

/** Live catalog from MySQL; falls back to the bundled seed when the DB is offline. */
export async function getProducts(): Promise<Product[]> {
  await connection(); // request-time data — never prerendered
  try {
    const [rows] = await pool.query<DbRow[]>(`${SELECT_BASE} ORDER BY id`);
    if (Array.isArray(rows) && rows.length > 0) return rows.map(rowToProduct);
    return PRODUCTS;
  } catch {
    logDbFallback("shop catalogue");
    return PRODUCTS;
  }
}

/** Single product for the detail page — DB first, bundled seed as a graceful fallback. */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  await connection();
  const fallback = PRODUCTS.find((p) => p.slug === slug) ?? null;
  try {
    const [rows] = await pool.query<DbRow[]>(`${SELECT_BASE} WHERE slug = ? LIMIT 1`, [slug]);
    if (rows.length > 0) return rowToProduct(rows[0]);
    return fallback;
  } catch {
    logDbFallback("product detail");
    return fallback;
  }
}

export type PriceLookup = Map<string, { id: number; name: string; price: number; stock: number }>;

/**
 * Strict price lookup for order placement — prices come only from the DB,
 * never from the client. Slugs missing from the table are simply absent;
 * the API route rejects the order in that case.
 */
export async function getProductPrices(slugs: string[]): Promise<PriceLookup> {
  const prices: PriceLookup = new Map();
  if (slugs.length === 0) return prices;
  const placeholders = slugs.map(() => "?").join(",");
  const [rows] = await pool.query<DbRow[]>(
    `${SELECT_BASE} WHERE slug IN (${placeholders})`,
    slugs,
  );
  for (const row of rows) {
    prices.set(row.slug, { id: row.id, name: row.name_en, price: Number(row.price_inr), stock: row.stock });
  }
  return prices;
}
