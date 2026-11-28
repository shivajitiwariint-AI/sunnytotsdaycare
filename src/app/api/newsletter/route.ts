import { connection } from "next/server";
import { pool } from "@/lib/db";

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** Subscribe an email address — duplicates are acknowledged silently. */
export async function POST(request: Request) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid JSON body");
  }

  const email = String((body as Record<string, unknown>)?.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad("Please enter a valid email");

  try {
    await pool.query("INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)", [email]);
  } catch (error) {
    console.error("[sunrise] newsletter: insert failed →", error);
    return Response.json({ error: "Could not subscribe right now — please try again." }, { status: 503 });
  }

  return Response.json({ ok: true }, { status: 201 });
}
