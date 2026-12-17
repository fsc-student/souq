"use server";

import { redirect } from "next/navigation";
import { ForbiddenError, NotFoundError } from "../listings";
import { createFeatureCheckout } from "../payments";
import { requireUser } from "../session";

export async function featureListingAction(listingId: string) {
  const user = await requireUser(`/listings/${listingId}`);
  let checkout;
  try {
    checkout = await createFeatureCheckout(user.id, listingId);
  } catch (e) {
    if (e instanceof ForbiddenError || e instanceof NotFoundError) return { error: e.message };
    console.error("[payments] checkout failed", e);
    return { error: "ما قدرنا نفتح صفحة الدفع، جرّبوا بعد شوي" };
  }
  // stripe-mock has no payment page, so in development we go to our own payment status page.
  if (process.env.STRIPE_API_BASE || !checkout.url) redirect(`/payments/${checkout.paymentId}`);
  redirect(checkout.url);
}
