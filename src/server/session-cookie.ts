// Reads Better Auth's signed session cookie outside Next.js (used by the realtime service).
// The cookie value is "<token>.<signature>", where the signature is an HMAC-SHA256 of the token
// with BETTER_AUTH_SECRET, in base64. We check the signature, then the session row in the database.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Db } from "./prisma";

const COOKIE_NAMES = ["__Secure-better-auth.session_token", "better-auth.session_token"];

function readCookie(header: string, name: string) {
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function verifySignedToken(value: string, secret: string): string | null {
  const dot = value.lastIndexOf(".");
  if (dot < 1) return null;
  const token = value.slice(0, dot);
  const signature = Buffer.from(value.slice(dot + 1), "base64");
  const expected = createHmac("sha256", secret).update(token).digest();
  if (signature.length !== expected.length || !timingSafeEqual(signature, expected)) return null;
  return token;
}

/** Returns the signed-in user for a Cookie header, or null. Banned users get null. */
export async function userFromCookieHeader(db: Db, cookieHeader: string | undefined, secret: string) {
  if (!cookieHeader) return null;
  for (const name of COOKIE_NAMES) {
    const raw = readCookie(cookieHeader, name);
    if (!raw) continue;
    const token = verifySignedToken(raw, secret);
    if (!token) return null;
    const session = await db.session.findUnique({
      where: { token },
      select: { expiresAt: true, user: { select: { id: true, name: true, bannedAt: true } } },
    });
    if (!session || session.expiresAt < new Date() || session.user.bannedAt) return null;
    return { id: session.user.id, name: session.user.name };
  }
  return null;
}
