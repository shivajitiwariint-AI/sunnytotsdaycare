import "server-only";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { ensureAdminSchema } from "@/lib/admin-schema";
import { dictionary } from "@/lib/dictionary";
import { POST_META, type PostCategory } from "@/data/site";
import { logDbFallback } from "@/lib/db-fallback";

export type BlogPost = {
  id: string;
  slug: string;
  category: PostCategory;
  image: string;
  titleEn: string;
  titleHi: string;
  excerptEn: string;
  excerptHi: string;
  date: string;
  readTime: string;
  bodyEn: string[];
  bodyHi: string[];
  published: boolean;
};

type BlogDbRow = RowDataPacket & {
  id: number;
  slug: string;
  category: PostCategory;
  image: string;
  title_en: string;
  title_hi: string;
  excerpt_en: string;
  excerpt_hi: string;
  date_label: string;
  read_time: string;
  body_en: string;
  body_hi: string;
  published: number;
  created_at: string;
};

const splitBody = (text: string): string[] =>
  text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

const joinBody = (paragraphs: string[]): string => paragraphs.map((p) => p.trim()).filter(Boolean).join("\n\n");

function rowToPost(row: BlogDbRow): BlogPost {
  return {
    id: String(row.id),
    slug: row.slug,
    category: row.category,
    image: row.image,
    titleEn: row.title_en,
    titleHi: row.title_hi,
    excerptEn: row.excerpt_en,
    excerptHi: row.excerpt_hi,
    date: row.date_label,
    readTime: row.read_time,
    bodyEn: splitBody(row.body_en),
    bodyHi: splitBody(row.body_hi),
    published: Boolean(row.published),
  };
}

/** Bundled starter articles, used when the table is empty or offline. */
export function starterPosts(): BlogPost[] {
  return POST_META.map((meta) => {
    const en = dictionary.en.posts.find((p) => p.slug === meta.slug)!;
    const hi = dictionary.hi.posts.find((p) => p.slug === meta.slug)!;
    return {
      id: `starter-${meta.slug}`,
      slug: meta.slug,
      category: meta.category,
      image: meta.image,
      titleEn: en.title,
      titleHi: hi.title,
      excerptEn: en.excerpt,
      excerptHi: hi.excerpt,
      date: en.date,
      readTime: en.readTime,
      bodyEn: en.body,
      bodyHi: hi.body,
      published: true,
    };
  });
}

/** Published posts for the public site — cached and tagged for the admin CMS. */
export async function getPublicPosts(): Promise<BlogPost[]> {
  "use cache";
  cacheTag("blog-posts");
  cacheLife("max");

  try {
    await ensureAdminSchema();
    const [rows] = await pool.query<BlogDbRow[]>(
      `SELECT * FROM blog_posts WHERE published = 1 ORDER BY created_at DESC, id DESC`,
    );
    if (rows.length > 0) return rows.map(rowToPost);
    return starterPosts();
  } catch {
    logDbFallback("blog");
    return starterPosts();
  }
}

/** Every post (including drafts) for the admin panel — never cached. */
export async function listAdminPosts(): Promise<BlogPost[]> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<BlogDbRow[]>(
    `SELECT * FROM blog_posts ORDER BY created_at DESC, id DESC`,
  );
  return rows.map(rowToPost);
}

export async function getAdminPost(id: number): Promise<BlogPost | null> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<BlogDbRow[]>(`SELECT * FROM blog_posts WHERE id = ?`, [id]);
  return rows.length ? rowToPost(rows[0]) : null;
}

export type BlogPostInput = {
  id?: number;
  slug: string;
  category: PostCategory;
  image: string;
  titleEn: string;
  titleHi: string;
  excerptEn: string;
  excerptHi: string;
  date: string;
  readTime: string;
  bodyEn: string;
  bodyHi: string;
  published: boolean;
};

export function validateBlogPost(input: BlogPostInput): string | null {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) return "Slug must be lowercase words separated by dashes";
  if (!input.titleEn.trim() || !input.titleHi.trim()) return "Both English and Hindi titles are required";
  if (input.titleEn.length > 220 || input.titleHi.length > 220) return "Titles must be 220 characters or fewer";
  if (!input.image.trim()) return "Choose an image";
  if (!input.excerptEn.trim() || !input.excerptHi.trim()) return "Both English and Hindi excerpts are required";
  if (!input.bodyEn.trim() || !input.bodyHi.trim()) return "Both English and Hindi article bodies are required";
  return null;
}

export async function saveBlogPost(input: BlogPostInput): Promise<number> {
  await connection();
  await ensureAdminSchema();
  const values = [
    input.slug,
    input.category,
    input.image,
    input.titleEn.trim(),
    input.titleHi.trim(),
    input.excerptEn.trim(),
    input.excerptHi.trim(),
    input.date.trim(),
    input.readTime.trim(),
    joinBody(splitBody(input.bodyEn)),
    joinBody(splitBody(input.bodyHi)),
    input.published ? 1 : 0,
  ];

  if (input.id) {
    await pool.query(
      `UPDATE blog_posts
          SET slug=?, category=?, image=?, title_en=?, title_hi=?, excerpt_en=?, excerpt_hi=?,
              date_label=?, read_time=?, body_en=?, body_hi=?, published=?
        WHERE id=?`,
      [...values, input.id],
    );
    return input.id;
  }

  const [result] = await pool.query(
    `INSERT INTO blog_posts
       (slug, category, image, title_en, title_hi, excerpt_en, excerpt_hi, date_label, read_time, body_en, body_hi, published)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    values,
  );
  return (result as { insertId: number }).insertId;
}

export async function deleteBlogPost(id: number): Promise<void> {
  await connection();
  await ensureAdminSchema();
  await pool.query("DELETE FROM blog_posts WHERE id = ?", [id]);
}

/** Copies the three bundled starter articles into the table (skips existing slugs). */
export async function importStarterPosts(): Promise<number> {
  await connection();
  await ensureAdminSchema();
  let inserted = 0;
  for (const post of starterPosts()) {
    const [result] = await pool.query(
      `INSERT IGNORE INTO blog_posts
         (slug, category, image, title_en, title_hi, excerpt_en, excerpt_hi, date_label, read_time, body_en, body_hi, published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        post.slug,
        post.category,
        post.image,
        post.titleEn,
        post.titleHi,
        post.excerptEn,
        post.excerptHi,
        post.date,
        post.readTime,
        post.bodyEn.join("\n\n"),
        post.bodyHi.join("\n\n"),
      ],
    );
    inserted += (result as { affectedRows: number }).affectedRows ?? 0;
  }
  return inserted;
}
