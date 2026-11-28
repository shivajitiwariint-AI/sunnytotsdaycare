import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { ADMIN_COOKIE, createAdminToken, verifyAdminToken, type AdminSession } from "@/lib/admin-session";

const SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours

export type { AdminSession } from "@/lib/admin-session";

export function adminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL ?? "admin@sunrisedaycare.local").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD ?? "fable-admin",
  };
}

/** Constant-time credential check (hashed to normalise length). */
export function validAdminCredentials(email: string, password: string): boolean {
  const { email: expectedEmail, password: expectedPassword } = adminCredentials();
  const givenEmail = email.trim().toLowerCase();
  const emailOk = createHash("sha256").update(givenEmail).digest().equals(createHash("sha256").update(expectedEmail).digest());
  const passwordOk = createHash("sha256").update(password).digest().equals(createHash("sha256").update(expectedPassword).digest());
  return emailOk && passwordOk;
}

export async function setAdminSession(email: string): Promise<void> {
  const session: AdminSession = { email, name: "Sunrise Daycare Admin", exp: Date.now() + SESSION_MS };
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, createAdminToken(session), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: Math.floor(SESSION_MS / 1000),
    // Local demos run over http; set COOKIE_SECURE=true behind HTTPS in production.
    secure: process.env.COOKIE_SECURE === "true",
  });
}

export async function clearAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return verifyAdminToken(token);
}

/** Guard for server actions and the panel layout — redirects to the login screen. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
