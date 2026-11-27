import "server-only";
import mysql from "mysql2/promise";

// Shared pool — XAMPP/phpMyAdmin local MySQL by default (see .env.local).
const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "fable_kindergarten",
  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: 4000,
  charset: "utf8mb4",
});

export { pool };
