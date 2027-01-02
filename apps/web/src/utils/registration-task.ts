/**
 * A placement hint for the next first run in this browser. The email opens
 * in another tab, so sessionStorage would lose it. Keep only the expiry of a
 * single fixed prompt, never a search, a model, an email or an account id.
 */
const key = "ov:continue-connect";
const duration = 60 * 60 * 1000;

type StorageAccess = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function rememberRegistrationTask(search: string, storage?: StorageAccess) {
  try {
    const params = new URLSearchParams(search);
    // A provider or email callback can come back to this same screen.
    if (params.has("via") || params.has("error")) return;
    if (params.get("src") === "site-devices" && params.getAll("src").length === 1) {
      (storage ?? localStorage).setItem(key, String(Date.now() + duration));
    } else {
      (storage ?? localStorage).removeItem(key);
    }
  } catch {
    // A disabled or full store leaves the normal chooser available.
  }
}

export function devicePromptAvailable(storage?: StorageAccess): boolean {
  try {
    const remaining = Number((storage ?? localStorage).getItem(key)) - Date.now();
    if (remaining > 0 && remaining <= duration) return true;
    dismissDevicePrompt(storage);
  } catch {
    // Storage can be blocked even in the middle of registration.
  }
  return false;
}

export function dismissDevicePrompt(storage?: StorageAccess) {
  try {
    (storage ?? localStorage).removeItem(key);
  } catch {
    // A prompt is optional. It must never block the next step.
  }
}
