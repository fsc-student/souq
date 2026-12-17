import { expect, test } from "@playwright/test";
import pg from "pg";
import Stripe from "stripe";
import { logIn } from "./helpers";

// The payment provider is stripe-mock (no real money). The test plays the provider:
// it sends the signed webhook itself, as Stripe would after a real payment.
test("a seller pays to feature a listing", async ({ page, request }) => {
  await logIn(page, "leila@example.com");
  await page.goto("/listings/lst_059");
  await page.getByTestId("feature-listing").click();

  await expect(page).toHaveURL(/\/payments\//);
  const status = page.getByTestId("payment-status");
  await expect(status).toHaveAttribute("data-status", "PENDING");

  const paymentId = new URL(page.url()).pathname.split("/").pop()!;
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const { rows } = await db.query('SELECT "providerRef" FROM payments WHERE id = $1', [paymentId]);
  await db.end();

  const payload = JSON.stringify({
    id: `evt_e2e_${Date.now()}`,
    object: "event",
    type: "checkout.session.completed",
    data: { object: { id: rows[0].providerRef, object: "checkout.session", payment_status: "paid" } },
  });
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret: process.env.STRIPE_WEBHOOK_SECRET!,
  });
  const res = await request.post("/api/webhooks/payments", {
    data: payload,
    headers: { "content-type": "application/json", "stripe-signature": signature },
  });
  expect(res.status()).toBe(200);

  // The page refreshes itself and now shows the status from the database.
  await expect(status).toHaveAttribute("data-status", "PAID", { timeout: 15_000 });
  await page.getByRole("link", { name: "رجوع للإعلان" }).click();
  await expect(page.getByTestId("featured-until")).toBeVisible();
});
