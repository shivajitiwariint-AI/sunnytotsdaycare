import "server-only";
import { connection } from "next/server";
import { cacheLife, cacheTag } from "next/cache";
import type { RowDataPacket } from "mysql2";
import { pool } from "@/lib/db";
import { ensureAdminSchema } from "@/lib/admin-schema";
import { mergeDeep, isPlainObject } from "@/lib/merge";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/data/settings";
import type { ContentOverrides } from "@/data/content";
import { logDbFallback } from "@/lib/db-fallback";

export type { ContentOverrides } from "@/data/content";

export type ContentRow = {
  pageKey: string;
  sectionKey: string;
  content: unknown;
  updatedAt: string;
};

type ContentDbRow = RowDataPacket & {
  page_key: string;
  section_key: string;
  locale: "en" | "hi";
  content: string;
  updated_at: string;
};

/** All CMS overrides, deep-merged over the bundled dictionary at render time. */
export async function getSiteContent(): Promise<ContentOverrides> {
  "use cache";
  cacheLife("max");
  cacheTag("site-content");

  const result: ContentOverrides = { en: {}, hi: {} };
  try {
    await ensureAdminSchema();
    const [rows] = await pool.query<ContentDbRow[]>(
      "SELECT page_key, section_key, locale, content FROM page_content",
    );
    // Later rows win; the editor stores one full section per locale.
    for (const row of rows) {
      try {
        result[row.locale][row.section_key] = JSON.parse(row.content);
      } catch {
        console.warn(`[sunrise] content: invalid JSON for ${row.section_key}/${row.locale}`);
      }
    }
  } catch {
    logDbFallback("page content");
  }
  return result;
}

/** Fresh rows for the admin editor (never cached). */
export async function getAdminContentRows(pageKey: string): Promise<ContentRow[]> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<ContentDbRow[]>(
    `SELECT page_key, section_key, locale, content, updated_at
       FROM page_content WHERE page_key = ? ORDER BY section_key, locale`,
    [pageKey],
  );
  const bySection = new Map<string, ContentRow>();
  for (const row of rows) {
    const existing = bySection.get(row.section_key);
    const parsed = safeParse(row.content);
    if (!existing) {
      bySection.set(row.section_key, {
        pageKey: row.page_key,
        sectionKey: row.section_key,
        content: { [row.locale]: parsed },
        updatedAt: String(row.updated_at),
      });
    } else {
      (existing.content as Record<string, unknown>)[row.locale] = parsed;
      existing.updatedAt = String(row.updated_at);
    }
  }
  return [...bySection.values()];
}

/** Number of customised section rows per page (for the Pages overview). */
export async function getCustomSectionCounts(): Promise<Record<string, number>> {
  await connection();
  try {
    await ensureAdminSchema();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT page_key, COUNT(DISTINCT section_key) AS sections
         FROM page_content GROUP BY page_key`,
    );
    return Object.fromEntries(rows.map((row) => [String(row.page_key), Number(row.sections)]));
  } catch {
    return {};
  }
}

export async function getAdminContentPair(
  pageKey: string,
  sectionKey: string,
): Promise<{ en: unknown; hi: unknown; updatedAt: string | null }> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<ContentDbRow[]>(
    `SELECT locale, content, updated_at FROM page_content
      WHERE page_key = ? AND section_key = ?`,
    [pageKey, sectionKey],
  );
  const out = { en: undefined as unknown, hi: undefined as unknown, updatedAt: null as string | null };
  for (const row of rows) {
    out[row.locale] = safeParse(row.content);
    out.updatedAt = String(row.updated_at);
  }
  return out;
}

export async function saveContentSection(
  pageKey: string,
  sectionKey: string,
  en: unknown,
  hi: unknown,
): Promise<void> {
  await connection();
  await ensureAdminSchema();
  if (!isPlainObject(en) && !Array.isArray(en)) throw new Error("English content must be an object or array");
  if (!isPlainObject(hi) && !Array.isArray(hi)) throw new Error("Hindi content must be an object or array");

  const payloadEn = JSON.stringify(en);
  const payloadHi = JSON.stringify(hi);
  if (payloadEn.length > 250_000 || payloadHi.length > 250_000) {
    throw new Error("This section is too large to save");
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const [locale, content] of [["en", payloadEn], ["hi", payloadHi]] as const) {
      await conn.query(
        `INSERT INTO page_content (page_key, section_key, locale, content)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE content = VALUES(content), updated_at = CURRENT_TIMESTAMP`,
        [pageKey, sectionKey, locale, content],
      );
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function resetContentSection(pageKey: string, sectionKey: string): Promise<void> {
  await connection();
  await ensureAdminSchema();
  await pool.query("DELETE FROM page_content WHERE page_key = ? AND section_key = ?", [
    pageKey,
    sectionKey,
  ]);
}

export async function resetPageContent(pageKey: string): Promise<void> {
  await connection();
  await ensureAdminSchema();
  await pool.query("DELETE FROM page_content WHERE page_key = ?", [pageKey]);
}

/* ── settings ─────────────────────────────────────────────── */

type SettingRow = RowDataPacket & { setting_key: string; value: string };

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag("site-settings");

  try {
    await ensureAdminSchema();
    const [rows] = await pool.query<SettingRow[]>(
      "SELECT setting_key, value FROM site_settings WHERE setting_key = 'site' LIMIT 1",
    );
    if (rows.length === 0) return DEFAULT_SETTINGS;
    return mergeDeep(DEFAULT_SETTINGS, safeParse(rows[0].value));
  } catch {
    logDbFallback("site settings");
    return DEFAULT_SETTINGS;
  }
}

export async function getAdminSettings(): Promise<SiteSettings> {
  await connection();
  await ensureAdminSchema();
  const [rows] = await pool.query<SettingRow[]>(
    "SELECT value FROM site_settings WHERE setting_key = 'site' LIMIT 1",
  );
  if (rows.length === 0) return DEFAULT_SETTINGS;
  return mergeDeep(DEFAULT_SETTINGS, safeParse(rows[0].value));
}

export async function saveSiteSettings(patch: unknown): Promise<SiteSettings> {
  await connection();
  await ensureAdminSchema();
  const current = await getAdminSettings();
  const next = mergeDeep(current, patch);
  await pool.query(
    `INSERT INTO site_settings (setting_key, value) VALUES ('site', ?)
     ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = CURRENT_TIMESTAMP`,
    [JSON.stringify(next)],
  );
  return next;
}

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}
