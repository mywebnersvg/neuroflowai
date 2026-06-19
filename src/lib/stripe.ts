import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export const PLANS = {
  free: { name: "Free", price: 0 },
  pro: { name: "Pro", price: 19, priceId: process.env.STRIPE_PRO_PRICE_ID },
  enterprise: { name: "Enterprise", price: 99, priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID },
} as const;
