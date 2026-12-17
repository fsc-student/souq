import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import { db } from "./db";

// The local OIDC test provider behaves like Google on our machine (video 161).
// It only exists in development: without TEST_OIDC_ISSUER the button is hidden.
const testOidcIssuer = process.env.TEST_OIDC_ISSUER;

export const auth = betterAuth({
  appName: "Souq",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      // The role is stored on the user, but nobody can set it from outside:
      // input: false means sign up and update requests ignore it.
      role: { type: "string", defaultValue: "USER", input: false },
      phone: { type: "string", required: false },
      city: { type: "string", required: false },
    },
  },
  databaseHooks: {
    session: {
      create: {
        // A banned user cannot start a new session (video 211).
        before: async (session) => {
          const user = await db.user.findUnique({
            where: { id: session.userId },
            select: { bannedAt: true },
          });
          if (user?.bannedAt) {
            throw new APIError("FORBIDDEN", { code: "BANNED_USER", message: "This account is banned" });
          }
        },
      },
    },
  },
  // Production would use the real Google provider instead, with placeholders from .env:
  // socialProviders: { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } },
  plugins: [
    ...(testOidcIssuer
      ? [
          genericOAuth({
            config: [
              {
                providerId: "test-oidc",
                name: "Google (تجريبي)",
                discoveryUrl: `${testOidcIssuer}/.well-known/openid-configuration`,
                clientId: process.env.TEST_OIDC_CLIENT_ID ?? "souq-local",
                clientSecret: process.env.TEST_OIDC_CLIENT_SECRET ?? "change-me",
                scopes: ["openid", "email", "profile"],
                pkce: true,
              },
            ],
          }),
        ]
      : []),
    nextCookies(), // keep last: lets Server Actions set the session cookie
  ],
});

export type Session = typeof auth.$Infer.Session;
