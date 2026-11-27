// Transport-safe pieces of the admin session — used by the request
// proxy (proxy.ts), server actions and the panel guard.

import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "fable_admin";

export type AdminSession = { email: string; name: string; exp: number };

const b64encode = (input: string) => Buffer.from(input, "utf8").toString("base64url");

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? "fable-local-dev-secret-change-in-production";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createAdminToken(session: AdminSession): string {
  const payload = b64encode(JSON.stringify(session));
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSession;
    if (typeof session.exp !== "number" || session.exp < Date.now()) return null;
    if (typeof session.email !== "string" || !session.email) return null;
    return session;
  } catch {
    return null;
  }
}
