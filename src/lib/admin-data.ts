import "server-only";
import { connection } from "next/server";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { ensureAdminSchema } from "@/lib/admin-schema";
import type { ProductCategory } from "@/data/products";

/* ─────────────────────────────────────────────
   Read-only admin queries. Every function degrades
   gracefully so the panel still renders when MySQL
   is unavailable.
   ───────────────────────────────────────────── */

export type AdminOrderSummary = {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  total: number;
  status: string;
  items: number;
  createdAt: string;
};

export type OverviewData = {
  orders: number;
  revenue: number;
  active: number;
  todayOrders: number;
  todayRevenue: number;
  messages: number;
  unreadMessages: number;
  subscribers: number;
  products: number;
  lowStock: number;
  series: { label: string; revenue: number; orders: number }[];
  recentOrders: AdminOrderSummary[];
  recentMessages: { id: number; name: string; subject: string; message: string; status: string; createdAt: string }[];
  lowStockProducts: { id: number; name: string; stock: number }[];
  topProducts: { name: string; qty: number; revenue: number }[];
};

export async function getAdminOverview(): Promise<OverviewData | null> {
  await connection();
  try {
    await ensureAdminSchema();

    const [[orderStats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(total), 0) AS revenue,
              SUM(status IN ('placed','confirmed','ready')) AS active
         FROM orders`,
    );
    const [[todayStats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total, COALESCE(SUM(total), 0) AS revenue
         FROM orders WHERE DATE(created_at) = CURDATE()`,
    );
    const [[messageStats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total, SUM(status = 'new') AS unread FROM contact_messages`,
    );
    const [[subscriberStats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM newsletter_subscribers`,
    );
    const [[productStats]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total, SUM(stock <= 5) AS low FROM products`,
    );
    const [seriesRows] = await pool.query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(DATE(created_at), '%Y-%m-%d') AS day,
              COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS items
         FROM orders
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY DATE(created_at)`,
    );
    const [recentOrders] = await pool.query<RowDataPacket[]>(
      `SELECT o.id, o.order_number, o.customer_name, o.customer_phone, o.total, o.status, o.created_at,
              (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items
         FROM orders o ORDER BY o.created_at DESC LIMIT 6`,
    );
    const [recentMessages] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, subject, message, status, created_at
         FROM contact_messages ORDER BY created_at DESC LIMIT 5`,
    );
    const [lowStockRows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name_en, stock FROM products WHERE stock <= 5 ORDER BY stock ASC, name_en ASC LIMIT 5`,
    );
    const [topRows] = await pool.query<RowDataPacket[]>(
      `SELECT product_name, SUM(quantity) AS qty, SUM(line_total) AS revenue
         FROM order_items GROUP BY product_name ORDER BY qty DESC LIMIT 5`,
    );

    const byDay = new Map(seriesRows.map((r) => [String(r.day), r]));
    const series = Array.from({ length: 7 }, (_, offset) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - offset));
      const key = date.toISOString().slice(0, 10);
      const row = byDay.get(key);
      return {
        label: date.toLocaleDateString("en-IN", { weekday: "short" }),
        revenue: Number(row?.revenue ?? 0),
        orders: Number(row?.items ?? 0),
      };
    });

    return {
      orders: Number(orderStats.total ?? 0),
      revenue: Number(orderStats.revenue ?? 0),
      active: Number(orderStats.active ?? 0),
      todayOrders: Number(todayStats.total ?? 0),
      todayRevenue: Number(todayStats.revenue ?? 0),
      messages: Number(messageStats.total ?? 0),
      unreadMessages: Number(messageStats.unread ?? 0),
      subscribers: Number(subscriberStats.total ?? 0),
      products: Number(productStats.total ?? 0),
      lowStock: Number(productStats.low ?? 0),
      series,
      recentOrders: recentOrders.map(mapOrderSummary),
      recentMessages: recentMessages.map((r) => ({
        id: Number(r.id),
        name: String(r.name),
        subject: String(r.subject),
        message: String(r.message),
        status: String(r.status),
        createdAt: String(r.created_at),
      })),
      lowStockProducts: lowStockRows.map((r) => ({
        id: Number(r.id),
        name: String(r.name_en),
        stock: Number(r.stock),
      })),
      topProducts: topRows.map((r) => ({
        name: String(r.product_name),
        qty: Number(r.qty ?? 0),
        revenue: Number(r.revenue ?? 0),
      })),
    };
  } catch (error) {
    console.error("[sunrise] admin overview failed →", error);
    return null;
  }
}

function mapOrderSummary(row: RowDataPacket): AdminOrderSummary {
  return {
    id: Number(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    total: Number(row.total),
    status: String(row.status),
    items: Number(row.items ?? 0),
    createdAt: String(row.created_at),
  };
}

/** Sidebar badge counts — new orders and unread enquiries. */
export async function getAdminBadges(): Promise<{ orders: number; messages: number }> {
  await connection();
  try {
    await ensureAdminSchema();
    const [[orders]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS n FROM orders WHERE status = 'placed'`,
    );
    const [[messages]] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS n FROM contact_messages WHERE status = 'new'`,
    );
    return { orders: Number(orders.n ?? 0), messages: Number(messages.n ?? 0) };
  } catch {
    return { orders: 0, messages: 0 };
  }
}

/* ── orders ─────────────────────────────────────────────── */

export type AdminOrderListItem = AdminOrderSummary & { address: string };

export async function getAdminOrders(options: {
  status?: string;
  q?: string;
  page?: number;
  perPage?: number;
}): Promise<{ list: AdminOrderListItem[]; total: number; page: number; perPage: number }> {
  await connection();
  await ensureAdminSchema();
  const page = Math.max(1, options.page ?? 1);
  const perPage = Math.min(50, Math.max(5, options.perPage ?? 15));
  const offset = (page - 1) * perPage;

  const where: string[] = [];
  const params: unknown[] = [];
  if (options.status && options.status !== "all") {
    where.push("o.status = ?");
    params.push(options.status);
  }
  if (options.q?.trim()) {
    where.push("(o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)");
    const like = `%${options.q.trim()}%`;
    params.push(like, like, like);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [[countRow]] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS n FROM orders o ${whereSql}`,
    params,
  );
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT o.id, o.order_number, o.customer_name, o.customer_phone, o.customer_address, o.total, o.status, o.created_at,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items
       FROM orders o ${whereSql} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
    [...params, perPage, offset],
  );

  return {
    list: rows.map((row) => ({ ...mapOrderSummary(row), address: String(row.customer_address) })),
    total: Number(countRow.n ?? 0),
    page,
    perPage,
  };
}

export type AdminOrderDetail = {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode: string | null;
  status: string;
  adminNote: string;
  createdAt: string;
  items: { id: number; name: string; unitPrice: number; quantity: number; lineTotal: number }[];
};

export async function getAdminOrder(id: number): Promise<AdminOrderDetail | null> {
  await connection();
  await ensureAdminSchema();
  const [orders] = await pool.query<RowDataPacket[]>(
    `SELECT id, order_number, customer_name, customer_phone, customer_address,
            subtotal, delivery_fee, discount, total, coupon_code, status, admin_note, created_at
       FROM orders WHERE id = ? LIMIT 1`,
    [id],
  );
  if (orders.length === 0) return null;
  const row = orders[0];
  const [items] = await pool.query<RowDataPacket[]>(
    `SELECT id, product_name, unit_price, quantity, line_total FROM order_items WHERE order_id = ? ORDER BY id`,
    [id],
  );

  return {
    id: Number(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    customerAddress: String(row.customer_address),
    subtotal: Number(row.subtotal),
    deliveryFee: Number(row.delivery_fee),
    discount: Number(row.discount),
    total: Number(row.total),
    couponCode: row.coupon_code ? String(row.coupon_code) : null,
    status: String(row.status),
    adminNote: row.admin_note ? String(row.admin_note) : "",
    createdAt: String(row.created_at),
    items: items.map((item) => ({
      id: Number(item.id),
      name: String(item.product_name),
      unitPrice: Number(item.unit_price),
      quantity: Number(item.quantity),
      lineTotal: Number(item.line_total),
    })),
  };
}

/* ── messages / subscribers ───────────────────────────── */

export type AdminMessage = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  classInterested: string | null;
  message: string;
  status: string;
  createdAt: string;
};

export async function getAdminMessages(status: string = "all"): Promise<AdminMessage[]> {
  await connection();
  await ensureAdminSchema();
  const params: unknown[] = [];
  let where = "";
  if (status !== "all") {
    where = "WHERE status = ?";
    params.push(status);
  }
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, name, email, phone, subject, class_interested, message, status, created_at
       FROM contact_messages ${where} ORDER BY created_at DESC LIMIT 200`,
    params,
  );
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    subject: String(row.subject),
    classInterested: row.class_interested ? String(row.class_interested) : null,
    message: String(row.message),
    status: String(row.status),
    createdAt: String(row.created_at),
  }));
}

export type AdminSubscriber = { id: number; email: string; createdAt: string };

export async function getAdminSubscribers(): Promise<AdminSubscriber[]> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 500`,
  );
  return rows.map((row) => ({
    id: Number(row.id),
    email: String(row.email),
    createdAt: String(row.created_at),
  }));
}

/* ── products (admin reads) ───────────────────────────── */

export type AdminProduct = {
  id: number;
  slug: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  category: ProductCategory;
  priceInr: number;
  stock: number;
  image: string;
  badgeEn: string | null;
  badgeHi: string | null;
};

function mapAdminProduct(row: RowDataPacket): AdminProduct {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    nameEn: String(row.name_en),
    nameHi: String(row.name_hi),
    descriptionEn: String(row.description_en),
    descriptionHi: String(row.description_hi),
    category: row.category as ProductCategory,
    priceInr: Number(row.price_inr),
    stock: Number(row.stock),
    image: String(row.image),
    badgeEn: row.badge_en ? String(row.badge_en) : null,
    badgeHi: row.badge_hi ? String(row.badge_hi) : null,
  };
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, slug, name_en, name_hi, description_en, description_hi, category, price_inr, stock, image, badge_en, badge_hi
       FROM products ORDER BY id DESC`,
  );
  return rows.map(mapAdminProduct);
}

export async function getAdminProduct(id: number): Promise<AdminProduct | null> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, slug, name_en, name_hi, description_en, description_hi, category, price_inr, stock, image, badge_en, badge_hi
       FROM products WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows.length ? mapAdminProduct(rows[0]) : null;
}
