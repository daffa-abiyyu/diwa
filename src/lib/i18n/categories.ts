import type { TranslationKey } from "./translations";

// Maps stored category names (English defaults and the older Indonesian
// defaults) to translation keys. Only the display changes; the value saved
// on a transaction is never rewritten. Custom categories are shown as typed.
const CATEGORY_KEYS: Record<string, TranslationKey> = {
  Food: "cat.food",
  Makanan: "cat.food",
  Shopping: "cat.shopping",
  Transport: "cat.transport",
  Bills: "cat.bills",
  Health: "cat.health",
  Entertainment: "cat.entertainment",
  Other: "cat.other",
  Salary: "cat.salary",
  Gaji: "cat.salary",
  Freelance: "cat.freelance",
  Lainnya: "cat.other",
  Transfer: "type.transfer",
  Gift: "cat.gift",
  Investment: "cat.investment",
};

export function translateCategory(
  category: string,
  t: (key: TranslationKey) => string,
): string {
  const key = CATEGORY_KEYS[category];
  return key ? t(key) : category;
}

const PAYMENT_KEYS = {
  Debit: "pm.Debit",
  Credit: "pm.Credit",
  "Bank transfer": "pm.Bank transfer",
  QRIS: "pm.QRIS",
  Cash: "pm.Cash",
  "E-Wallet": "pm.E-Wallet",
  Other: "pm.Other",
} as const satisfies Record<string, TranslationKey>;

const ACCOUNT_TYPE_KEYS = {
  Bank: "acctType.Bank",
  "E-Wallet": "acctType.E-Wallet",
  Cash: "acctType.Cash",
  Other: "acctType.Other",
} as const satisfies Record<string, TranslationKey>;

export function translatePayment(
  method: string,
  t: (key: TranslationKey) => string,
): string {
  const key = (PAYMENT_KEYS as Record<string, TranslationKey>)[method];
  return key ? t(key) : method;
}

export function translateAccountType(
  type: string,
  t: (key: TranslationKey) => string,
): string {
  const key = (ACCOUNT_TYPE_KEYS as Record<string, TranslationKey>)[type];
  return key ? t(key) : type;
}
