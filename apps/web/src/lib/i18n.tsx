import { I18nProvider } from "@lingui/react";
import {
  activateLocale,
  createAppI18n,
  isLocale,
  resolveLocale,
  type Locale,
} from "@openvalens/i18n";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * Web language (#67): a saved choice, else the browser's languages. Switching
 * re-renders in place; no reload. The choice is a per-browser convenience
 * kept in localStorage, so a blocked or empty storage simply falls back.
 */

const STORAGE_KEY = "openvalens.locale";

function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function initialLocale(): Locale {
  const browser = typeof navigator === "undefined" ? [] : [...(navigator.languages ?? [])];
  return resolveLocale([readSaved(), ...browser]);
}

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale, persist?: boolean) => void;
}>({
  locale: "en",
  setLocale: () => {},
});

export function AppI18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const i18n = useMemo(() => createAppI18n(locale), []); // eslint-disable-line react-hooks/exhaustive-deps
  const setLocale = useCallback(
    (next: Locale, persist = true) => {
      if (i18n.locale !== next) activateLocale(i18n, next);
      if (persist) {
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // The choice still applies while this tab is open.
        }
      }
      setLocaleState(next);
    },
    [i18n],
  );
  const value = useMemo(() => ({ locale, setLocale }), [locale, setLocale]);
  if (typeof document !== "undefined") document.documentElement.lang = locale;
  return (
    <LocaleContext.Provider value={value}>
      <I18nProvider i18n={i18n}>{children}</I18nProvider>
    </LocaleContext.Provider>
  );
}

export function useAppLocale() {
  return useContext(LocaleContext);
}

/** A site visit can suggest a language. Only a choice or submission saves it. */
export function useSuggestedLocale(hint: Locale | undefined) {
  const { setLocale } = useAppLocale();
  useLayoutEffect(() => {
    if (hint && !isLocale(readSaved())) setLocale(hint, false);
  }, [hint, setLocale]);
}
