type Document = { url: string; version: string };

type Options = {
  mode: string;
  signUp: boolean;
  terms: Document | null;
  privacy: Document | null;
  healthDataConsent: Document | null;
};

function readable(document: Document | null): document is Document {
  if (
    typeof document?.version !== "string" ||
    !document.version.trim() ||
    typeof document.url !== "string"
  )
    return false;
  try {
    const { protocol } = new URL(document.url);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

/** Fail closed on partial responses, including a failed refresh with stale data. */
export function signUpAvailability(options: Options | undefined, failed: boolean) {
  if (failed || !options) return { state: "failed" } as const;
  if (options.mode !== "cloud" || !options.signUp) return { state: "disabled" } as const;
  const { terms, privacy, healthDataConsent } = options;
  if (!readable(terms) || !readable(privacy) || !readable(healthDataConsent)) {
    return { state: "missing" } as const;
  }
  // Remount the form if any acknowledgement changes, including while resending.
  const key = JSON.stringify([terms.version, privacy.version, healthDataConsent.version]);
  return { state: "ready", terms, privacy, healthDataConsent, key } as const;
}
