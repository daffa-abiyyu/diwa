"use client";

import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Info } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";

type FinancialSummaryProps = {
  income: number;
  expenses: number;
  transfers: number;
};

/**
 * Income / Expenses / Transfers for the selected period.
 * Transfers are shown as neutral money movement between the person's own accounts,
 * visually separated and never mixed into income or expense totals.
 */
export function FinancialSummary({ income, expenses, transfers }: FinancialSummaryProps) {
  const { rupiah } = useFormat();
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const card = (index: number) => ({
    initial: reduceMotion ? false : ({ opacity: 0, y: 8 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { delay: reduceMotion ? 0 : index * 0.05, type: "spring", stiffness: 420, damping: 30 } as const,
  });

  return (
    <section className="fin-summary" aria-label={t("fs.title")}>
      <motion.article className="fin-card" data-tone="positive" {...card(0)}>
        <span className="fin-icon" aria-hidden="true">
          <ArrowDownLeft size={18} strokeWidth={2.6} />
        </span>
        <div className="min-w-0">
          <p className="fin-label">{t("home.income")}</p>
          <p className="fin-amount sensitive-value">+{rupiah(income)}</p>
          <p className="fin-hint">{t("fs.incomeHint")}</p>
        </div>
      </motion.article>

      <motion.article className="fin-card" data-tone="negative" {...card(1)}>
        <span className="fin-icon" aria-hidden="true">
          <ArrowUpRight size={18} strokeWidth={2.6} />
        </span>
        <div className="min-w-0">
          <p className="fin-label">{t("home.expenses")}</p>
          <p className="fin-amount sensitive-value">−{rupiah(expenses)}</p>
          <p className="fin-hint">{t("fs.expenseHint")}</p>
        </div>
      </motion.article>

      <motion.article className="fin-card fin-card-transfer" data-tone="neutral" {...card(2)}>
        <span className="fin-icon" aria-hidden="true">
          <ArrowLeftRight size={18} strokeWidth={2.6} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="fin-label">{t("home.transfers")}</p>
            <span className="fin-badge">
              <Info size={10} aria-hidden="true" />
              {t("fs.notCounted")}
            </span>
          </div>
          <p className="fin-amount sensitive-value">{rupiah(transfers)}</p>
          <p className="fin-hint">{t("fs.transferHint")}</p>
        </div>
      </motion.article>
    </section>
  );
}
