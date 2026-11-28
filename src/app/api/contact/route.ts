import { connection } from "next/server";
import { pool } from "@/lib/db";

function bad(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** Store a tour / admissions enquiry in contact_messages. */
export async function POST(request: Request) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid JSON body");
  }

  const { name, email, phone, subject, classInterested, message } = (body ?? {}) as Record<string, unknown>;

  const cleanName = String(name ?? "").trim();
  const cleanEmail = String(email ?? "").trim();
  const cleanPhone = String(phone ?? "").trim() || null;
  const cleanSubject = String(subject ?? "").trim().slice(0, 160);
  const cleanClass = String(classInterested ?? "").trim().slice(0, 80) || null;
  const cleanMessage = String(message ?? "").trim();

  if (cleanName.length < 2) return bad("Please tell us your name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) return bad("Please enter a valid email");
  if (cleanSubject.length === 0) return bad("Please choose a subject");
  if (cleanMessage.length < 10) return bad("Please write a little more detail (min. 10 characters)");

  try {
    await pool.query(
      "INSERT INTO contact_messages (name, email, phone, subject, class_interested, message) VALUES (?, ?, ?, ?, ?, ?)",
      [cleanName, cleanEmail, cleanPhone, cleanSubject, cleanClass, cleanMessage],
    );
  } catch (error) {
    console.error("[sunrise] contact: insert failed →", error);
    return Response.json({ error: "Message could not be saved right now — please call us." }, { status: 503 });
  }

  return Response.json({ ok: true }, { status: 201 });
}
