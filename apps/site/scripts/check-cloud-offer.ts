/**
 * Compare the static public offer to the price fields returned to web
 * billing. Accept only the two anonymous prices on stdin, never an account
 * payload, API key or Stripe credential. See cloud-journeys.md.
 */
import { CLOUD_PRICES, PRICE_CURRENCY } from "../src/lib/site";

export function checkCloudOffer(prices: unknown): void {
  if (!prices || typeof prices !== "object" || Object.keys(prices).length !== 2) {
    throw new Error("Expected only the monthly and annual billing prices");
  }
  for (const [plan, offer] of [
    ["monthly", CLOUD_PRICES.monthly],
    ["annual", CLOUD_PRICES.yearly],
  ] as const) {
    const price = (prices as Record<string, unknown>)[plan];
    if (
      !price ||
      typeof price !== "object" ||
      !("amount" in price) ||
      price.amount !== Math.round(Number(offer.amount) * 100) ||
      !("currency" in price) ||
      typeof price.currency !== "string" ||
      price.currency.toUpperCase() !== PRICE_CURRENCY
    ) {
      throw new Error(`The ${plan} Cloud price is unavailable or differs from billing`);
    }
  }
}

if (import.meta.main) {
  checkCloudOffer(await Bun.stdin.json());
  console.log("The public monthly and annual Cloud prices match the supplied billing prices.");
}
