"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";

type FinancialInsightProps = {
  expenses: number;
  /** Month-over-month spending change in percent, or null when there is no baseline. */
  spendingChange?: number | null;
  /** Reports variant: no trend arrow and no month comparison. */
  simple?: boolean;
};

export function FinancialInsight({ expenses, spendingChange = null, simple = false }: FinancialInsightProps) {
  const { t } = useTranslation();

  if (simple) {
    return (
      <section className="dashboard-insight">
        <Sparkles className="insight-sparkle text-warning shrink-0" size={24} />
        <div>
          <strong>{expenses ? t("home.insightReady") : t("home.insightStart")}</strong>
          <p>{expenses ? t("home.insightReadySub") : t("home.insightStartSub")}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-insight">
      <Sparkles className="insight-sparkle text-warning shrink-0" size={24} />
      <div>
        <strong>
          {spendingChange === null
            ? expenses
              ? t("home.insightReady")
              : t("home.insightStart")
            : spendingChange < 0
              ? t("home.insightLess", { percent: Math.abs(spendingChange) })
              : spendingChange > 0
                ? t("home.insightMore", { percent: spendingChange })
                : t("home.insightSame")}
        </strong>
        <p>
          {spendingChange === null
            ? expenses
              ? t("home.insightReadySub")
              : t("home.insightStartSub")
            : spendingChange < 0
              ? t("home.insightGood")
              : t("home.insightReview")}
        </p>
      </div>
      <ArrowUpRight
        className={`ml-auto shrink-0 ${spendingChange !== null && spendingChange > 0 ? "text-warning" : "text-success"}`}
        size={25}
      />
    </section>
  );
}
