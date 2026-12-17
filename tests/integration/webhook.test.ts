import Stripe from "stripe";
import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/webhooks/payments/route";
import { db } from "@/server/db";
import { makeCategory, makeListing, makeUser } from "./factories";

const secret = process.env.STRIPE_WEBHOOK_SECRET!;

async function pendingPayment() {
  const leila = await makeUser({ name: "ليلى" });
  const listing = await makeListing(leila.id, (await makeCategory()).id);
  const payment = await db.payment.create({
    data: {
      listingId: listing.id,
      userId: leila.id,
      provider: "stripe",
      providerRef: `cs_test_${listing.id}`,
      amount: 5,
    },
  });
  return { listing, payment };
}

function event(sessionId: string, id = "evt_test_1") {
  return JSON.stringify({
    id,
    object: "event",
    type: "checkout.session.completed",
    data: { object: { id: sessionId, object: "checkout.session", payment_status: "paid" } },
  });
}

function send(payload: string, key = secret) {
  const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: key });
  return POST(
    new Request("http://localhost/api/webhooks/payments", {
      method: "POST",
      headers: { "stripe-signature": signature, "content-type": "application/json" },
      body: payload,
    }),
  );
}

describe("payment webhook", () => {
  it("a valid signed event marks the payment PAID and features the listing for 7 days", async () => {
    const { listing, payment } = await pendingPayment();

    const res = await send(event(payment.providerRef));

    expect(res.status).toBe(200);
    expect((await db.payment.findUniqueOrThrow({ where: { id: payment.id } })).status).toBe("PAID");
    const featuredUntil = (await db.listing.findUniqueOrThrow({ where: { id: listing.id } })).featuredUntil!;
    const days = (featuredUntil.getTime() - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(6.99);
    expect(days).toBeLessThanOrEqual(7);
  });

  it("the same event twice changes nothing the second time", async () => {
    const { listing, payment } = await pendingPayment();
    await send(event(payment.providerRef, "evt_test_dup"));
    const first = (await db.listing.findUniqueOrThrow({ where: { id: listing.id } })).featuredUntil;

    const res = await send(event(payment.providerRef, "evt_test_dup"));

    expect(await res.json()).toEqual({ received: true, result: "already-processed" });
    expect((await db.listing.findUniqueOrThrow({ where: { id: listing.id } })).featuredUntil).toEqual(first);
  });

  it("a forged signature gets 400 and nothing is paid", async () => {
    const { listing, payment } = await pendingPayment();

    const res = await send(event(payment.providerRef), "whsec_wrong_secret");

    expect(res.status).toBe(400);
    expect((await db.payment.findUniqueOrThrow({ where: { id: payment.id } })).status).toBe("PENDING");
    expect((await db.listing.findUniqueOrThrow({ where: { id: listing.id } })).featuredUntil).toBeNull();
  });

  it("a request without a signature gets 400", async () => {
    const res = await POST(
      new Request("http://localhost/api/webhooks/payments", { method: "POST", body: "{}" }),
    );
    expect(res.status).toBe(400);
  });
});
