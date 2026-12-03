import { format, parseISO, subDays } from "date-fns";
import type { Transaction } from "@/lib/types/wallet";
import type { ReportPeriod } from "../types";

/**
 * Resolves a period to an inclusive yyyy-MM-dd window. Conventions are the ones the
 * dashboard already used: 1D = today, 1W = last 7 days including today,
 * 1M = current calendar month to date, 1Y = current calendar year to date.
 * Dates are compared as plain strings so no timezone conversion can shift a day.
 */
export function resolvePeriodRange(
  period: ReportPeriod,
  today: string,
): { from: string; to: string } {
  switch (period.range) {
    case "1D":
      return { from: today, to: today };
    case "1W":
      return {
        from: format(subDays(parseISO(`${today}T00:00:00`), 6), "yyyy-MM-dd"),
        to: today,
      };
    case "1M":
      return { from: `${today.slice(0, 7)}-01`, to: today };
    case "1Y":
      return { from: `${today.slice(0, 4)}-01-01`, to: today };
    case "Custom": {
      if (period.from && period.to) {
        return period.from <= period.to
          ? { from: period.from, to: period.to }
          : { from: period.to, to: period.from };
      }
      return { from: "0000-01-01", to: today };
    }
  }
}

export function filterByPeriod(
  transactions: Transaction[],
  period: ReportPeriod,
  today: string,
): Transaction[] {
  const { from, to } = resolvePeriodRange(period, today);
  return transactions.filter((item) => item.date >= from && item.date <= to);
}
