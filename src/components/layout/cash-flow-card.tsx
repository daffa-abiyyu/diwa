"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { format, parseISO, subMonths } from "date-fns";
import { enUS, id as idLocale } from "date-fns/locale";
import { useTranslation } from "@/components/providers/language-provider";
import type { Transaction } from "@/lib/types/wallet";

type CashFlowCardProps = {
  transactions: Transaction[];
  baseDate: string; // YYYY-MM-DD, the "current" day
  showAmounts: boolean;
  formatMoney: (value: number) => string;
};

// Income vs expense for the last 6 months, derived from existing transactions.
export function CashFlowCard({
  transactions,
  baseDate,
  showAmounts,
  formatMoney,
}: CashFlowCardProps) {
  const { t, language } = useTranslation();
  const locale = language === "id" ? idLocale : enUS;

  const months = useMemo(() => {
    const base = parseISO(baseDate);
    return Array.from({ length: 6 }, (_, index) => {
      const date = subMonths(base, 5 - index);
      const key = format(date, "yyyy-MM");
      let income = 0;
      let expense = 0;
      for (const item of transactions) {
        if (!item.date.startsWith(key)) continue;
        if (item.type === "income") income += item.amount;
        else if (item.type === "expense") expense += item.amount;
      }
      return { key, date, income, expense };
    });
  }, [transactions, baseDate]);

  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const current = months[months.length - 1];
  const net = current.income - current.expense;

  return (
    <section className="surface-card p-4 sm:p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="section-title">{t("reports.cashFlow")}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("reports.cashFlowDesc")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-micro font-bold uppercase text-muted-foreground">
            {t("reports.net")}
          </p>
          <p
            className={`sensitive-value font-mono text-sm font-bold tabular-nums ${
              net >= 0
                ? "text-success dark:text-success"
                : "text-destructive dark:text-destructive"
            }`}
          >
            {showAmounts ? `${net >= 0 ? "+" : "−"}${formatMoney(Math.abs(net))}` : "Rp ••••"}
          </p>
        </div>
      </div>
      <div
        role="img"
        aria-label={t("reports.cashFlow")}
        className="flex h-32 items-end gap-2"
      >
        {months.map((month, index) => (
          <div key={month.key} className="flex h-full min-w-0 flex-1 flex-col">
            <div className="flex flex-1 items-end justify-center gap-1">
              <motion.div
                className="w-2.5 rounded-t-full bg-success sm:w-3"
                initial={{ height: 0 }}
                animate={{ height: `${(month.income / max) * 100}%` }}
                transition={{ duration: 0.7, delay: index * 0.05, ease: "easeOut" }}
              />
              <motion.div
                className="w-2.5 rounded-t-full bg-destructive sm:w-3"
                initial={{ height: 0 }}
                animate={{ height: `${(month.expense / max) * 100}%` }}
                transition={{ duration: 0.7, delay: index * 0.05 + 0.05, ease: "easeOut" }}
              />
            </div>
            <p className="mt-2 text-center text-micro font-semibold text-muted-foreground">
              {format(month.date, "MMM", { locale })}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-center gap-4 text-caption text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-success" />
          {t("home.income")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-destructive" />
          {t("home.expenses")}
        </span>
      </div>
    </section>
  );
}
