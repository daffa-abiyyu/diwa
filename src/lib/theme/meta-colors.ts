// PWA / browser-chrome colours. The Metadata API and the web manifest need
// literal values (they cannot read CSS variables), so they are defined once here.
// The ThemeProvider overrides <meta name="theme-color"> at runtime with the real
// --background token, so these only matter for the first paint and installs.
export const META_COLORS = {
  light: "#f7f5ee",
  dark: "#16171a",
} as const;
