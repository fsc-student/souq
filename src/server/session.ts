import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { getRedis } from "./redis";
import { verifySignedToken } from "./session-cookie";

/** The current session, read on the server from the request cookies. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * When a session was ended by a ban, send the person to the log in page with "الحساب موقوف".
 * (The ban deleted the session, so we look up the old token in Redis.)
 */
export async function redirectIfBanned() {
  const store = await cookies();
  const raw =
    store.get("__Secure-better-auth.session_token")?.value ?? store.get("better-auth.session_token")?.value;
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!raw || !secret) return;
  const token = verifySignedToken(decodeURIComponent(raw), secret);
  if (token && (await getRedis().exists(`banned-session:${token}`))) redirect("/login?error=banned");
}

/**
 * Use at the top of protected pages and inside Server Actions.
 * Hiding a button is not protection: the server checks every time.
 */
export async function requireUser(returnTo = "/") {
  const session = await getSession();
  if (!session) {
    await redirectIfBanned();
    redirect(`/login?callbackUrl=${encodeURIComponent(returnTo)}`);
  }
  return session.user;
}
