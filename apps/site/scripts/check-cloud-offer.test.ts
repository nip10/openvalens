import { expect, test } from "bun:test";
import { checkCloudOffer } from "./check-cloud-offer";

test("the public offer matches the owner billing fixture and rejects drift", () => {
  const monthly = { amount: 799, currency: "eur" };
  const annual = { amount: 6900, currency: "eur" };
  expect(() => checkCloudOffer({ monthly, annual })).not.toThrow();
  for (const prices of [
    { monthly: null, annual },
    { monthly: { ...monthly, amount: 800 }, annual },
    { monthly, annual: { ...annual, currency: "usd" } },
    { monthly, annual, extra: true },
  ])
    expect(() => checkCloudOffer(prices)).toThrow();
});
