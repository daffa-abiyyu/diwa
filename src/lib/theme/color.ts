// Colour helpers used only by the ThemeProvider for the custom accent picker.
// They convert a user-chosen hex colour to the OKLCH numbers that globals.css
// consumes (--ac-l / --ac-c / --ac-h).

const HEX_PATTERN = /^#?([0-9a-f]{6})$/i;

export function normalizeHex(value: string): string | null {
  const match = HEX_PATTERN.exec(value.trim());
  return match ? `#${match[1].toLowerCase()}` : null;
}

function srgbToLinear(channel: number) {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export type Oklch = { l: number; c: number; h: number };

export function hexToOklch(hex: string): Oklch | null {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  const n = Number.parseInt(normalized.slice(1), 16);
  const r = srgbToLinear(((n >> 16) & 255) / 255);
  const g = srgbToLinear(((n >> 8) & 255) / 255);
  const b = srgbToLinear((n & 255) / 255);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const c = Math.hypot(A, B);
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 0.004 ? 0 : h };
}

/** Keeps a custom colour inside a range where text and outlines stay readable. */
export function toAccentVars(hex: string): { l: string; c: string; h: string } | null {
  const oklch = hexToOklch(hex);
  if (!oklch) return null;
  const l = Math.min(0.92, Math.max(0.38, oklch.l));
  const c = Math.min(0.3, oklch.c);
  return { l: l.toFixed(3), c: c.toFixed(3), h: oklch.h.toFixed(1) };
}
