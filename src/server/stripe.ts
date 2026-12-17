// The official Stripe library. In development it talks to stripe-mock, Stripe's own local test server.
import Stripe from "stripe";

function connection() {
  const base = process.env.STRIPE_API_BASE; // for example http://localhost:12111 for stripe-mock
  if (!base) return {};
  const url = new URL(base);
  return {
    host: url.hostname,
    port: url.port || (url.protocol === "https:" ? 443 : 80),
    protocol: url.protocol.replace(":", "") as "http" | "https",
  };
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_placeholder", {
  ...connection(),
  maxNetworkRetries: 1,
});
