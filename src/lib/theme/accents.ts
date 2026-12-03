// Accent catalogue. Colours themselves live in globals.css ([data-accent="…"]);
// this file only lists the identifiers, their translation keys and persistence keys.
import type { TranslationKey } from "@/lib/i18n/translations";

export const ACCENT_PRESETS = [
  "blue",
  "sky",
  "cyan",
  "teal",
  "emerald",
  "green",
  "lime",
  "yellow",
  "amber",
  "orange",
  "coral",
  "red",
  "rose",
  "pink",
  "magenta",
  "purple",
  "violet",
  "indigo",
] as const;

export type AccentPreset = (typeof ACCENT_PRESETS)[number];
export type AccentColor = AccentPreset | "custom";

export const DEFAULT_ACCENT: AccentPreset = "blue";
export const DEFAULT_CUSTOM_ACCENT = "#7c3aed";

export const THEME_STORAGE_KEY = "theme";
export const ACCENT_STORAGE_KEY = "diwa-accent";
export const CUSTOM_ACCENT_STORAGE_KEY = "diwa-accent-custom";
/** Pre-computed OKLCH numbers of the custom accent, read by the no-flash script. */
export const ACCENT_VARS_STORAGE_KEY = "diwa-accent-vars";

export const ACCENT_LABEL_KEYS: Record<AccentColor, TranslationKey> = {
  blue: "accent.blue",
  sky: "accent.sky",
  cyan: "accent.cyan",
  teal: "accent.teal",
  emerald: "accent.emerald",
  green: "accent.green",
  lime: "accent.lime",
  yellow: "accent.yellow",
  amber: "accent.amber",
  orange: "accent.orange",
  coral: "accent.coral",
  red: "accent.red",
  rose: "accent.rose",
  pink: "accent.pink",
  magenta: "accent.magenta",
  purple: "accent.purple",
  violet: "accent.violet",
  indigo: "accent.indigo",
  custom: "accent.custom",
};

export function isAccentColor(value: unknown): value is AccentColor {
  return value === "custom" || (ACCENT_PRESETS as readonly unknown[]).includes(value);
}
