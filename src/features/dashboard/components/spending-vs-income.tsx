"use client";

import { motion } from "motion/react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";

type SpendingVsIncomeProps = {
  income: number;
  expenses: number;
  showAmounts: boolean;
};

export function SpendingVsIncome({ income, expenses, showAmounts }: SpendingVsIncomeProps) {
  const { rupiah } = useFormat();
  const { t } = useTranslation();
  return (
      <section className="surface-card p-4 sm:p-5" style={{ marginBottom: "1rem" }}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="section-title">{t("home.spendingVsIncome")}</h2>
        {income > 0 && (
          <span className="text-xs font-bold tabular-nums text-muted-foreground">
            {t("home.spentOfIncome", {
              percent: Math.min(999, Math.round((expenses / income) * 100)),
            })}
          </span>
        )}
      </div>
      {income > 0 ? (
        <>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.round((expenses / income) * 100))}
            className="h-3 overflow-hidden rounded-full bg-muted dark:bg-card"
          >
            <motion.div
              className={`h-full rounded-full ${
                expenses > income
                  ? "bg-destructive"
                  : expenses / income >= 0.8
                    ? "bg-warning"
                    : "bg-success"
              }`}
              initial={{ width: "0%" }}
              animate={{ width: `${Math.min(100, (expenses / income) * 100)}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>{expenses > income ? t("home.overspent") : t("home.remaining")}</span>
            <strong
              className={`sensitive-value font-mono text-sm tabular-nums ${
                expenses > income ? "text-destructive" : "text-success"
              }`}
            >
              {showAmounts ? rupiah(Math.abs(income - expenses)) : "Rp ••••••"}
            </strong>
          </p>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t("home.noIncome")}</p>
      )}
    </section>
  );
}
