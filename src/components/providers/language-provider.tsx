"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createFormatters, type Formatters } from "@/lib/i18n/format";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  translations,
  type Language,
  type TranslationKey,
} from "@/lib/i18n/translations";

type LanguageContextValue = {
  language: Language;
  /** Locale-aware number, currency and date formatters bound to the active language. */
  formatters: Formatters;
  setLanguage: (language: Language) => void;
  t: (
    key: TranslationKey,
    params?: Record<string, string | number>,
  ) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const listeners = new Set<() => void>();

function isLanguage(value: string | null): value is Language {
  return value === "en" || value === "id";
}

function readLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === LANGUAGE_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Server and first client render use the default (Indonesian); the stored
  // preference is applied right after hydration without a mismatch.
  const language = useSyncExternalStore(
    subscribe,
    readLanguage,
    () => DEFAULT_LANGUAGE,
  );

  const setLanguage = useCallback((next: Language) => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice then lasts for the session only.
    }
    listeners.forEach((notify) => notify());
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const formatters = useMemo(() => createFormatters(language), [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      formatters,
      setLanguage,
      t: (key, params) => {
        const template =
          translations[language][key] ?? translations.en[key] ?? key;
        if (!params) return template;
        return template.replace(/\{(\w+)\}/g, (match, name: string) =>
          name in params ? String(params[name]) : match,
        );
      },
    }),
    [language, formatters, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used inside <LanguageProvider>.");
  }
  return context;
}

/** Shorthand for components that only need number/currency/date formatting. */
export function useFormat() {
  return useTranslation().formatters;
}
