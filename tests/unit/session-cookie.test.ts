import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifySignedToken } from "@/server/session-cookie";

const secret = "unit-test-secret";
const sign = (token: string, key = secret) =>
  `${token}.${createHmac("sha256", key).update(token).digest("base64")}`;

describe("verifySignedToken (realtime service auth)", () => {
  it("returns the token when the signature is right", () => {
    expect(verifySignedToken(sign("abc123"), secret)).toBe("abc123");
  });

  it("refuses a forged signature or a changed token", () => {
    expect(verifySignedToken(sign("abc123", "another-secret"), secret)).toBeNull();
    expect(verifySignedToken(sign("abc123").replace("abc123", "abc124"), secret)).toBeNull();
    expect(verifySignedToken("no-signature", secret)).toBeNull();
  });
});
