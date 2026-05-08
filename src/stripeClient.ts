import Stripe from "stripe";

function getSecretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY environment variable is not set");
  return key;
}

function getPublishableKey(): string {
  const secret = getSecretKey();
  if (secret.startsWith("sk_test_")) {
    return secret.replace("sk_test_", "pk_test_");
  }
  if (secret.startsWith("sk_live_")) {
    return secret.replace("sk_live_", "pk_live_");
  }
  throw new Error("Cannot derive publishable key from secret key format");
}

export async function getUncachableStripeClient() {
  return new Stripe(getSecretKey(), { apiVersion: "2025-08-27.basil" as any });
}

export async function getStripePublishableKey() {
  return getPublishableKey();
}

export async function getStripeSecretKey() {
  return getSecretKey();
}

let stripeSync: any = null;

export async function getStripeSync() {
  if (!stripeSync) {
    const { StripeSync } = await import("stripe-replit-sync");
    stripeSync = new StripeSync({
      poolConfig: {
        connectionString: process.env.DATABASE_URL!,
        max: 2,
      },
      stripeSecretKey: getSecretKey(),
    });
  }
  return stripeSync;
}
