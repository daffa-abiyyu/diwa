import { format as formatDate, parseISO } from "date-fns";
import { enUS, id as idID } from "date-fns/locale";
import { LOCALE_BY_LANGUAGE, type Language } from "./translations";

const DATE_FNS_LOCALE = { id: idID, en: enUS } as const;

/** Locale-aware formatters. Currency stays IDR; separators follow the active language. */
export function createFormatters(language: Language) {
  const locale = LOCALE_BY_LANGUAGE[language];
  const integer = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const compact = new Intl.NumberFormat(locale, {
    notation: "compact",
    maximumFractionDigits: 2,
  });
  const dateTime = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return {
    locale,
    /** "Rp 1.250.000" (id) / "Rp 1,250,000" (en) */
    rupiah: (amount: number) => `Rp ${integer.format(Math.round(amount))}`,
    /** "1,2 jt" (id) / "1.2M" (en) */
    compactRupiah: (amount: number) => compact.format(amount),
    number: (value: number) => integer.format(value),
    /** "yyyy-MM-dd" → "5 Des" / "Dec 5" */
    shortDate: (date: string) =>
      formatDate(parseISO(`${date}T00:00:00`), language === "id" ? "d MMM" : "MMM d", {
        locale: DATE_FNS_LOCALE[language],
      }),
    timeLabel: (iso?: string) => {
      if (!iso) return "";
      const parsed = parseISO(iso);
      return Number.isNaN(parsed.getTime()) ? "" : formatDate(parsed, "HH:mm");
    },
    dateTime: (iso: string | number | Date) => dateTime.format(new Date(iso)),
  };
}

export type Formatters = ReturnType<typeof createFormatters>;
