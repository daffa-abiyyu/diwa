import type { TranslationKey } from "./translations";

/** Error carrying a translation key, so UI layers can show it in the active language. */
export class LocalizedError extends Error {
  readonly key: TranslationKey;
  constructor(key: TranslationKey, fallback: string) {
    super(fallback);
    this.name = "LocalizedError";
    this.key = key;
  }
}

type Translate = (key: TranslationKey) => string;

/** Message for display: translated for LocalizedError / validation keys, raw message otherwise. */
export function errorText(error: unknown, t: Translate, fallback: TranslationKey): string {
  if (error instanceof LocalizedError) return t(error.key);
  if (error instanceof Error && error.message) return error.message;
  return t(fallback);
}

/** zod messages in this app are translation keys; translate them at display time. */
export function validationText(message: string | undefined, t: Translate): string {
  return message ? t(message as TranslationKey) : "";
}
