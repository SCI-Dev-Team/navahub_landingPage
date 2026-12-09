"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { defaultLocale, dictionaries, type Locale } from "@/lib/i18n";

const STORAGE_KEY = "navahub-locale";

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** Look up a dictionary key. */
  t: (key: string) => string;
  /** Pick from an English/Khmer pair written inline. */
  tx: (en: string, km: string) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  // Restore the visitor's choice. It is only ever written when they change it (below), so
  // React's double-run of effects in development can't overwrite it with the default.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      // Storage blocked (private mode): stay on the default.
    }
    if (saved === "en" || saved === "km") {
      const timer = window.setTimeout(() => setLocaleState(saved), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures.
    }
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = locale === "km" ? "km" : "en";
    document.documentElement.classList.toggle("locale-km", locale === "km");
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key: string) => dictionaries[locale][key] ?? dictionaries.en[key] ?? key,
      tx: (en: string, km: string) => (locale === "km" ? km : en),
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return ctx;
}
