import { expect, test } from "bun:test";

import {
  devicePromptAvailable,
  dismissDevicePrompt,
  rememberRegistrationTask,
} from "./registration-task";

function memory() {
  let value: string | null = null;
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => {
      value = next;
    },
    removeItem: () => {
      value = null;
    },
  };
}

test("only the static devices placement survives verification, storing just an expiry", () => {
  const store = memory();
  rememberRegistrationTask("?lang=pt-PT&src=site-devices&model=private", store);
  expect(store.getItem()).toMatch(/^\d+$/);
  rememberRegistrationTask("?via=apple&error=cancelled", store);
  expect(devicePromptAvailable(store)).toBe(true);
  dismissDevicePrompt(store);
  expect(devicePromptAvailable(store)).toBe(false);
});

test("direct sign-ups, other placements and expired hints keep the neutral chooser", () => {
  const store = memory();
  for (const search of [
    "",
    "?src=site-hero",
    "?src=site-devices-private",
    "?src=site-devices&src=other",
  ]) {
    rememberRegistrationTask("?src=site-devices", store);
    rememberRegistrationTask(search, store);
    expect(devicePromptAvailable(store)).toBe(false);
  }
  for (const expiry of [Date.now() - 1, Date.now() + 7200000, NaN]) {
    store.setItem("", String(expiry));
    expect(devicePromptAvailable(store)).toBe(false);
    expect(store.getItem()).toBeNull();
  }
});

test("storage errors never block registration or the first task", () => {
  const fail = (): never => {
    throw new Error("blocked");
  };
  const store = { getItem: fail, setItem: fail, removeItem: fail };
  rememberRegistrationTask("?src=site-devices", store);
  expect(devicePromptAvailable(store)).toBe(false);
  dismissDevicePrompt(store);
});
