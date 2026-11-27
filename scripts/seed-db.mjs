// One-shot setup: creates fable_kindergarten and seeds all tables.
// Run from the project root:  node scripts/seed-db.mjs
import { promises as fs } from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

const host = process.env.DB_HOST ?? "127.0.0.1";
const port = Number(process.env.DB_PORT ?? 3306);
const user = process.env.DB_USER ?? "root";
const password = process.env.DB_PASSWORD ?? "";

const sql = await fs.readFile(path.join(process.cwd(), "database", "schema.sql"), "utf8");
const statements = sql
  .replace(/^--.*$/gm, "")
  .split(/;\s*(?:\r?\n|$)/)
  .map((s) => s.trim())
  .filter(Boolean);

const conn = await mysql.createConnection({ host, port, user, password, multipleStatements: false });
console.log(`Connected to MySQL at ${host}:${port} as ${user}`);

for (const statement of statements) {
  const head = statement.split("\n")[0].slice(0, 72);
  await conn.query(statement);
  console.log("✓", head);
}

const [rows] = await conn.query("SELECT COUNT(*) AS n FROM fable_kindergarten.products");
console.log(`\nDone — products table holds ${rows[0].n} rows.`);
await conn.end();
