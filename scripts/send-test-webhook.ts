// Sends a signed test event to our payment webhook, as the provider would.
// It signs with the placeholder secret from .env using the Stripe library's test helper.
//
//   npx tsx scripts/send-test-webhook.ts <paymentId> [--event-id evt_...] [--bad-signature]
import "dotenv/config";
import Stripe from "stripe";
import { createPrisma } from "../src/server/prisma";

const args = process.argv.slice(2);
const paymentId = args[0];
if (!paymentId) {
  console.error("usage: tsx scripts/send-test-webhook.ts <paymentId> [--event-id evt_...] [--bad-signature]");
  process.exit(1);
}
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const badSignature = args.includes("--bad-signature");
const eventId = flag("--event-id") ?? `evt_test_${Date.now()}`;
const url = process.env.WEBHOOK_URL ?? "http://localhost:3000/api/webhooks/payments";

async function main() {
  const db = createPrisma();
  const payment = await db.payment.findUnique({ where: { id: paymentId } });
  await db.$disconnect();
  if (!payment) {
    console.error(`payment ${paymentId} not found`);
    process.exitCode = 1;
    return;
  }

  const payload = JSON.stringify({
    id: eventId,
    object: "event",
    type: "checkout.session.completed",
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: payment.providerRef,
        object: "checkout.session",
        client_reference_id: payment.id,
        metadata: { paymentId: payment.id, listingId: payment.listingId },
        payment_status: "paid",
        status: "complete",
        amount_total: Math.round(Number(payment.amount) * 100),
        currency: "usd",
      },
    },
  });

  const secret = badSignature
    ? "whsec_this_is_not_the_right_secret"
    : (process.env.STRIPE_WEBHOOK_SECRET ?? "");
  const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret });
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "stripe-signature": signature },
    body: payload,
  });
  console.log(`${eventId} -> ${res.status} ${await res.text()}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
