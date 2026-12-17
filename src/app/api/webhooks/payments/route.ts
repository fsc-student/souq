import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { confirmFeaturePayment, markPaymentFailed, notifyPaymentConfirmed } from "@/server/payments";
import { stripe } from "@/server/stripe";

// The payment provider calls this URL directly with a signed message.
// This is the ONLY place that confirms a payment.
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return NextResponse.json({ error: "missing signature" }, { status: 400 });

  // The raw body, exactly as sent: the signature is computed over these bytes.
  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    console.warn("[webhook] rejected: invalid signature");
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid") {
      console.log(`[webhook] ${event.id} session ${session.id} not paid yet (${session.payment_status})`);
      return NextResponse.json({ received: true });
    }
    const result = await confirmFeaturePayment(session.id);
    if (result.status === "already-processed") {
      console.log(
        `[webhook] ${event.id} already processed: payment ${result.paymentId} is PAID, nothing changed`,
      );
    } else if (result.status === "paid") {
      console.log(`[webhook] ${event.id} payment ${result.paymentId} PAID, listing featured for 7 days`);
      await notifyPaymentConfirmed(result.paymentId!);
    } else {
      console.warn(`[webhook] ${event.id} unknown session ${session.id}`);
    }
    return NextResponse.json({ received: true, result: result.status });
  }

  if (event.type === "checkout.session.expired") {
    await markPaymentFailed((event.data.object as Stripe.Checkout.Session).id);
  }
  return NextResponse.json({ received: true });
}
