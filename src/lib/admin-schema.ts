import "server-only";
import { pool } from "@/lib/db";

// Adds the CMS tables to an existing fable_kindergarten database without
// requiring a re-import of database/schema.sql. Safe to run repeatedly.

let schemaPromise: Promise<void> | null = null;

// Don't retry a failed migration on every render — a short cooldown keeps
// the log quiet and avoids hammering a MySQL server that is still starting.
const RETRY_NS = 30e9; // 30 seconds
let lastFailureNs = 0;
// Monotonic clock (no Date.now(), which is forbidden during prerendering).
const nowNs = () => {
  const [seconds, nanos] = process.hrtime();
  return seconds * 1e9 + nanos;
};

async function ignoreDuplicate(sql: string) {
  try {
    await pool.query(sql);
  } catch (error) {
    const code = (error as { code?: string }).code;
    // 1060 = duplicate column, 1061 = duplicate key, 1091 = missing column
    if (code !== "ER_DUP_FIELDNAME" && code !== "ER_DUP_KEYNAME" && code !== "ER_CANT_DROP_FIELD_OR_KEY") {
      console.warn("[sunrise] admin schema:", (error as Error).message);
    }
  }
}

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS page_content (
      id INT AUTO_INCREMENT PRIMARY KEY,
      page_key VARCHAR(64) NOT NULL,
      section_key VARCHAR(64) NOT NULL,
      locale ENUM('en','hi') NOT NULL,
      content LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_page_section_locale (page_key, section_key, locale)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      setting_key VARCHAR(64) PRIMARY KEY,
      value LONGTEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS blog_posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(120) NOT NULL UNIQUE,
      category ENUM('News','Parenting Tips','Recipes') NOT NULL DEFAULT 'News',
      image VARCHAR(255) NOT NULL,
      title_en VARCHAR(220) NOT NULL,
      title_hi VARCHAR(220) NOT NULL,
      excerpt_en TEXT NOT NULL,
      excerpt_hi TEXT NOT NULL,
      date_label VARCHAR(60) NOT NULL DEFAULT '',
      read_time VARCHAR(40) NOT NULL DEFAULT '4 min read',
      body_en LONGTEXT NOT NULL,
      body_hi LONGTEXT NOT NULL,
      published TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await ignoreDuplicate("ALTER TABLE orders ADD COLUMN admin_note TEXT NULL");
  await ignoreDuplicate(
    "ALTER TABLE orders MODIFY status ENUM('placed','confirmed','ready','completed','cancelled') NOT NULL DEFAULT 'placed'",
  );
  await ignoreDuplicate(
    "ALTER TABLE contact_messages ADD COLUMN status ENUM('new','read','replied') NOT NULL DEFAULT 'new'",
  );
}

export function ensureAdminSchema(): Promise<void> {
  if (!schemaPromise) {
    if (nowNs() - lastFailureNs < RETRY_NS) {
      return Promise.reject(new Error("MySQL temporarily unavailable"));
    }
    schemaPromise = migrate().catch((error) => {
      schemaPromise = null;
      lastFailureNs = nowNs();
      throw error;
    });
  }
  return schemaPromise;
}
