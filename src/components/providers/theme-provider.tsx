"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import {
  ACCENT_STORAGE_KEY,
  ACCENT_VARS_STORAGE_KEY,
  CUSTOM_ACCENT_STORAGE_KEY,
  DEFAULT_ACCENT,
  DEFAULT_CUSTOM_ACCENT,
  THEME_STORAGE_KEY,
  isAccentColor,
  type AccentColor,
} from "@/lib/theme/accents";
import { normalizeHex, toAccentVars } from "@/lib/theme/color";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";
export type { AccentColor };

type ThemeState = { theme: Theme; accent: AccentColor; customAccent: string };

const DEFAULT_STATE: ThemeState = {
  theme: "light",
  accent: DEFAULT_ACCENT,
  customAccent: DEFAULT_CUSTOM_ACCENT,
};

const listeners = new Set<() => void>();
let state: ThemeState = DEFAULT_STATE;
let initialized = false;

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Storage can be unavailable (private mode); the choice then lasts for the session. */
  }
}

function readState(): ThemeState {
  const storedTheme = readStorage(THEME_STORAGE_KEY);
  const storedAccent = readStorage(ACCENT_STORAGE_KEY);
  const storedCustom = normalizeHex(readStorage(CUSTOM_ACCENT_STORAGE_KEY) ?? "");
  return {
    theme: isTheme(storedTheme) ? storedTheme : DEFAULT_STATE.theme,
    accent: isAccentColor(storedAccent) ? storedAccent : DEFAULT_STATE.accent,
    customAccent: storedCustom ?? DEFAULT_STATE.customAccent,
  };
}

function getSnapshot(): ThemeState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  if (!initialized) {
    state = readState();
    initialized = true;
  }
  return state;
}

function getServerSnapshot(): ThemeState {
  return DEFAULT_STATE;
}

function systemPrefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Writes the current theme + accent onto <html>. Pure DOM side effect. */
function applyToDocument(next: ThemeState) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const resolved: ResolvedTheme =
    next.theme === "system" ? (systemPrefersDark() ? "dark" : "light") : next.theme;
  root.classList.toggle("dark", resolved === "dark");
  root.dataset.accent = next.accent;

  const customVars = next.accent === "custom" ? toAccentVars(next.customAccent) : null;
  if (customVars) {
    root.style.setProperty("--ac-l", customVars.l);
    root.style.setProperty("--ac-c", customVars.c);
    root.style.setProperty("--ac-h", customVars.h);
  } else {
    root.style.removeProperty("--ac-l");
    root.style.removeProperty("--ac-c");
    root.style.removeProperty("--ac-h");
  }

  // Keep the browser UI colour in sync with the real page background token.
  const background = getComputedStyle(document.body).backgroundColor;
  if (background) {
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((tag) => {
        tag.content = background;
      });
  }
}

function commit(next: ThemeState) {
  state = next;
  initialized = true;
  applyToDocument(next);
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === THEME_STORAGE_KEY ||
      event.key === ACCENT_STORAGE_KEY ||
      event.key === CUSTOM_ACCENT_STORAGE_KEY
    ) {
      commit(readState());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function subscribeToSystemTheme(listener: () => void) {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    if (getSnapshot().theme === "system") applyToDocument(getSnapshot());
    listener();
  };
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const getSystemSnapshot = (): ResolvedTheme => (systemPrefersDark() ? "dark" : "light");
const getServerSystemSnapshot = (): ResolvedTheme => "light";

function setTheme(theme: Theme) {
  writeStorage(THEME_STORAGE_KEY, theme);
  commit({ ...getSnapshot(), theme });
}

function setAccent(accent: AccentColor) {
  if (!isAccentColor(accent)) return;
  writeStorage(ACCENT_STORAGE_KEY, accent);
  commit({ ...getSnapshot(), accent });
}

/** Selects the custom accent and stores the chosen colour. Ignores invalid input. */
function setCustomAccent(hex: string) {
  const normalized = normalizeHex(hex);
  if (!normalized) return;
  const vars = toAccentVars(normalized);
  writeStorage(CUSTOM_ACCENT_STORAGE_KEY, normalized);
  if (vars) writeStorage(ACCENT_VARS_STORAGE_KEY, JSON.stringify(vars));
  writeStorage(ACCENT_STORAGE_KEY, "custom");
  commit({ ...getSnapshot(), accent: "custom", customAccent: normalized });
}

export function useTheme() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemSnapshot,
    getServerSystemSnapshot,
  );
  const resolvedTheme: ResolvedTheme = current.theme === "system" ? systemTheme : current.theme;
  return {
    theme: current.theme,
    resolvedTheme,
    setTheme,
    accent: current.accent,
    setAccent,
    customAccent: current.customAccent,
    setCustomAccent,
  };
}

type ThemeProviderProps = {
  children: ReactNode;
  disableTransitionOnChange?: boolean;
};

/**
 * Applies the persisted theme + accent to <html>. The inline script in the root
 * layout does the same before first paint; this keeps React state and DOM in sync
 * afterwards (including cross-tab changes).
 */
export function ThemeProvider({
  children,
  disableTransitionOnChange = false,
}: ThemeProviderProps) {
  const { theme, accent, customAccent } = useTheme();

  useEffect(() => {
    let transitionStyle: HTMLStyleElement | undefined;
    if (disableTransitionOnChange) {
      transitionStyle = document.createElement("style");
      transitionStyle.textContent = "*,*::before,*::after{transition:none!important}";
      document.head.appendChild(transitionStyle);
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => transitionStyle?.remove()),
      );
    }
    applyToDocument(getSnapshot());
    return () => transitionStyle?.remove();
  }, [theme, accent, customAccent, disableTransitionOnChange]);

  return children;
}
