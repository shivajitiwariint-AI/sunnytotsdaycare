import "server-only";
import { pool } from "@/lib/db";
import { ensureAdminSchema } from "@/lib/admin-schema";
import type { ProductCategory } from "@/data/products";

export const ORDER_STATUSES = ["placed", "confirmed", "ready", "completed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const MESSAGE_STATUSES = ["new", "read", "replied"] as const;

const CATEGORIES: ProductCategory[] = ["play", "learn", "mealtime", "wear"];

export type ProductInput = {
  id?: number;
  slug: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  category: ProductCategory;
  priceInr: number;
  stock: number;
  image: string;
  badgeEn: string;
  badgeHi: string;
};

export function validateProduct(input: ProductInput): string | null {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) return "Slug must be lowercase words separated by dashes.";
  if (input.slug.length > 80) return "Slug must be 80 characters or fewer.";
  if (!input.nameEn.trim() || !input.nameHi.trim()) return "Both English and Hindi names are required.";
  if (input.nameEn.length > 160 || input.nameHi.length > 160) return "Names must be 160 characters or fewer.";
  if (!input.descriptionEn.trim() || !input.descriptionHi.trim()) return "Both English and Hindi descriptions are required.";
  if (input.descriptionEn.length > 255 || input.descriptionHi.length > 255) return "Descriptions must be 255 characters or fewer.";
  if (!CATEGORIES.includes(input.category)) return "Choose a valid category.";
  if (!Number.isFinite(input.priceInr) || input.priceInr <= 0 || input.priceInr > 10_000_000) return "Enter a valid price in INR.";
  if (!Number.isInteger(input.stock) || input.stock < 0 || input.stock > 100_000) return "Stock must be a whole number of 0 or more.";
  if (!input.image.trim() || input.image.length > 255) return "Choose an image path.";
  if (!input.image.startsWith("/") && !input.image.startsWith("http")) return "Image must be an /images path or a full URL.";
  return null;
}

export async function saveProduct(input: ProductInput): Promise<number> {
  await ensureAdminSchema();
  const values = [
    input.slug,
    input.nameEn.trim(),
    input.nameHi.trim(),
    input.descriptionEn.trim(),
    input.descriptionHi.trim(),
    input.category,
    input.priceInr,
    input.stock,
    input.image.trim(),
    input.badgeEn.trim() || null,
    input.badgeHi.trim() || null,
  ];

  try {
    if (input.id) {
      await pool.query(
        `UPDATE products
            SET slug=?, name_en=?, name_hi=?, description_en=?, description_hi=?, category=?,
                price_inr=?, stock=?, image=?, badge_en=?, badge_hi=?
          WHERE id=?`,
        [...values, input.id],
      );
      return input.id;
    }
    const [result] = await pool.query(
      `INSERT INTO products (slug, name_en, name_hi, description_en, description_hi, category, price_inr, stock, image, badge_en, badge_hi)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      values,
    );
    return (result as { insertId: number }).insertId;
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") throw new Error("That slug is already used by another product.");
    throw error;
  }
}

export async function deleteProduct(id: number): Promise<void> {
  await ensureAdminSchema();
  await pool.query("DELETE FROM products WHERE id = ?", [id]);
}

export async function setOrderStatus(id: number, status: OrderStatus, note: string): Promise<void> {
  await ensureAdminSchema();
  if (!ORDER_STATUSES.includes(status)) throw new Error("Unknown order status.");
  if (note.length > 2000) throw new Error("Note is too long.");
  await pool.query("UPDATE orders SET status = ?, admin_note = ? WHERE id = ?", [status, note || null, id]);
}

export async function setMessageStatus(id: number, status: string): Promise<void> {
  await ensureAdminSchema();
  if (!MESSAGE_STATUSES.includes(status as (typeof MESSAGE_STATUSES)[number])) {
    throw new Error("Unknown message status.");
  }
  await pool.query("UPDATE contact_messages SET status = ? WHERE id = ?", [status, id]);
}

export async function deleteMessage(id: number): Promise<void> {
  await ensureAdminSchema();
  await pool.query("DELETE FROM contact_messages WHERE id = ?", [id]);
}

export async function deleteSubscriber(id: number): Promise<void> {
  await ensureAdminSchema();
  await pool.query("DELETE FROM newsletter_subscribers WHERE id = ?", [id]);
}
