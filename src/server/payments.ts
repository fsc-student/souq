import "server-only";
import { FEATURE_DAYS, FEATURE_PRICE_USD, nextFeaturedUntil } from "@/lib/featured";
import { db } from "./db";
import { notify } from "./notifications";
import { ForbiddenError, NotFoundError } from "./listings";
import { stripe } from "./stripe";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Step 1: a PENDING payment in our database, then a checkout session at the provider.
 * Nothing here marks anything as paid: only the signed webhook does that.
 */
export async function createFeatureCheckout(userId: string, listingId: string) {
  const listing = await db.listing.findUnique({
    where: { id: listingId },
    select: { sellerId: true, status: true, title: true },
  });
  if (!listing) throw new NotFoundError();
  if (listing.sellerId !== userId) throw new ForbiddenError();
  if (listing.status !== "ACTIVE") throw new ForbiddenError("بس الإعلانات النشطة بتتميّز");

  const payment = await db.payment.create({
    data: {
      listingId,
      userId,
      provider: "stripe",
      providerRef: `pending_${crypto.randomUUID()}`, // replaced by the session id below
      amount: FEATURE_PRICE_USD,
      currency: "USD",
    },
  });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: payment.id,
    metadata: { paymentId: payment.id, listingId },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: FEATURE_PRICE_USD * 100,
          product_data: { name: `تمييز إعلان لمدة ${FEATURE_DAYS} أيام` },
        },
      },
    ],
    success_url: `${siteUrl}/payments/${payment.id}?status=success`,
    cancel_url: `${siteUrl}/payments/${payment.id}?status=cancel`,
  });

  await db.payment.update({ where: { id: payment.id }, data: { providerRef: session.id } });
  return { paymentId: payment.id, sessionId: session.id, url: session.url };
}

export type WebhookResult = {
  status: "paid" | "already-processed" | "ignored" | "unknown-payment";
  paymentId?: string;
};

/**
 * Step 2, from the signed webhook only: find the payment by the provider's reference
 * and, in one transaction, mark it PAID and feature the listing for 7 days.
 * The same event twice changes nothing (idempotent).
 */
export async function confirmFeaturePayment(sessionId: string): Promise<WebhookResult> {
  return db.$transaction(async (tx) => {
    // Lock the payment row so two copies of the same event cannot both pass the check.
    const rows = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM payments WHERE "providerRef" = ${sessionId} FOR UPDATE`;
    if (rows.length === 0) return { status: "unknown-payment" as const };
    const payment = await tx.payment.findUniqueOrThrow({
      where: { id: rows[0].id },
      include: { listing: { select: { featuredUntil: true } } },
    });
    if (payment.status === "PAID") return { status: "already-processed" as const, paymentId: payment.id };
    await tx.payment.update({ where: { id: payment.id }, data: { status: "PAID" } });
    await tx.listing.update({
      where: { id: payment.listingId },
      data: { featuredUntil: nextFeaturedUntil(payment.listing.featuredUntil) },
    });
    return { status: "paid" as const, paymentId: payment.id };
  });
}

/** After a payment is confirmed: tell the seller, in the app and by email. */
export async function notifyPaymentConfirmed(paymentId: string) {
  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: { listing: { select: { id: true, title: true } } },
  });
  if (!payment) return;
  await notify(
    payment.userId,
    "payment",
    {
      title: "تأكّد الدفع وصار إعلانكم مميّز",
      body: payment.listing.title,
      href: `/listings/${payment.listing.id}`,
    },
    {
      email: {
        template: "payment",
        data: { listingTitle: payment.listing.title, listingId: payment.listing.id },
      },
    },
  );
}

export async function markPaymentFailed(sessionId: string) {
  await db.payment.updateMany({
    where: { providerRef: sessionId, status: "PENDING" },
    data: { status: "FAILED" },
  });
}
