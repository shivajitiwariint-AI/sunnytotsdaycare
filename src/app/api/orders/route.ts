import { connection } from "next/server";
import { pool } from "@/lib/db";
import { getProductPrices } from "@/lib/products";
import { SHOP } from "@/data/shop";

type IncomingItem = { slug?: unknown; qty?: unknown };

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** Place an order from the cart — prices are always re-fetched from MySQL. */
export async function POST(request: Request) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid JSON body");
  }

  const { customer, items, coupon } = (body ?? {}) as {
    customer?: { name?: unknown; phone?: unknown; address?: unknown };
    items?: IncomingItem[];
    coupon?: unknown;
  };

  // ── validate customer ───────────────────────────────────────
  const name = String(customer?.name ?? "").trim();
  const phone = String(customer?.phone ?? "").replace(/[\s-]/g, "").replace(/^\+91/, "");
  const address = String(customer?.address ?? "").trim();

  if (name.length < 2) return bad("Please tell us your name");
  if (!/^[6-9]\d{9}$/.test(phone)) return bad("Please enter a valid 10-digit Indian mobile number");
  if (address.length < 10) return bad("Please enter the full delivery address");

  // ── validate items ──────────────────────────────────────────
  if (!Array.isArray(items) || items.length === 0) return bad("Cart is empty");
  const parsed = items.slice(0, 50).map((raw) => ({
    slug: String(raw?.slug ?? "").trim(),
    qty: Math.floor(Number(raw?.qty)),
  }));
  if (parsed.some((l) => !l.slug || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 99)) {
    return bad("One or more cart items are invalid");
  }

  // ── price everything from the database ──────────────────────
  const slugs = [...new Set(parsed.map((l) => l.slug))];
  let prices;
  try {
    prices = await getProductPrices(slugs);
  } catch (error) {
    console.error("[sunrise] orders: database unavailable →", error);
    return Response.json({ error: "Shop is temporarily unavailable — please try again in a moment." }, { status: 503 });
  }
  if (slugs.some((s) => !prices.has(s))) return bad("One or more products no longer exist");

  let subtotal = 0;
  for (const line of parsed) subtotal += prices.get(line.slug)!.price * line.qty;

  const orderLines = parsed.map((line) => {
    const item = prices.get(line.slug)!;
    return {
      slug: line.slug,
      qty: line.qty,
      unitPrice: item.price,
      lineTotal: item.price * line.qty,
    };
  });

  const couponCode = String(coupon ?? "").trim().toUpperCase();
  const couponValid = couponCode === SHOP.couponCode;
  const discount = couponValid ? Math.round(subtotal * SHOP.couponRate) : 0;
  const deliveryFee = subtotal >= SHOP.freeDeliveryAbove ? 0 : SHOP.deliveryFee;
  const total = subtotal - discount + deliveryFee;

  // ── persist order + items in one transaction ────────────────
  const now = new Date();
  const datePart = now.toISOString().slice(2, 10).replace(/-/g, "");
  const orderNumber = `FB${datePart}-${Math.floor(1000 + Math.random() * 9000)}`;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO orders
        (order_number, customer_name, customer_phone, customer_address,
         subtotal, delivery_fee, discount, total, coupon_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderNumber, name, phone, address, subtotal, deliveryFee, discount, total, couponValid ? SHOP.couponCode : null],
    );
    const orderId = (result as { insertId: number }).insertId;

    for (const line of parsed) {
      const item = prices.get(line.slug)!;
      await conn.query(
        `INSERT INTO order_items
          (order_id, product_id, product_name, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, item.id, item.name, item.price, line.qty, item.price * line.qty],
      );
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    console.error("[sunrise] orders: transaction failed →", error);
    return Response.json({ error: "Could not place the order — please try again." }, { status: 503 });
  } finally {
    conn.release();
  }

  return Response.json(
    {
      orderNumber,
      createdAt: now.toISOString(),
      items: orderLines,
      subtotal,
      discount,
      deliveryFee,
      total,
    },
    { status: 201 },
  );
}
