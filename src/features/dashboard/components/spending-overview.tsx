"use client";

import { ChartNoAxesColumn, ChevronRight } from "lucide-react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import { translateCategory } from "@/lib/i18n/categories";
import { CATEGORY_COLORS } from "../types";

type SpendingOverviewProps = {
  expenses: number;
  categoryEntries: [string, number][];
  categoryGradient: string;
  showAmounts: boolean;
  /** Dashboard variant: titled with a chevron into Reports. Reports variant: with a subtitle. */
  variant: "dashboard" | "reports";
  onOpenReports?: () => void;
};

export function SpendingOverview({
  expenses,
  categoryEntries,
  categoryGradient,
  showAmounts,
  variant,
  onOpenReports,
}: SpendingOverviewProps) {
  const { compactRupiah } = useFormat();
  const { t } = useTranslation();
  return (
    <section className="dashboard-spending surface-card">
      {variant === "dashboard" ? (
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ChartNoAxesColumn className="text-primary-ink" size={19} />
            <div>
              <h2 className="section-title">{t("home.spendingOverview")}</h2>
            </div>
          </div>
          <button
            type="button"
            className="icon-button border-0 bg-transparent"
            onClick={onOpenReports}
            aria-label={t("home.openReports")}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      ) : (
        <div className="mb-5">
          <h2 className="section-title">{t("home.spendingOverview")}</h2>
          <p className="mt-1 text-xs text-muted-foreground">{t("reports.expenseCategories")}</p>
        </div>
      )}
      <div className="spending-content">
        <div
          className="spending-donut"
          style={{
            background: categoryGradient
              ? `conic-gradient(${categoryGradient})`
              : "conic-gradient(var(--muted) 0% 100%)",
          }}
        >
          <div className="spending-donut-center">
            <span>Rp</span>
            <strong>{showAmounts ? compactRupiah(expenses) : "••••••"}</strong>
            <small>{t("home.totalExpense")}</small>
          </div>
        </div>
        <div className="spending-legend">
          {categoryEntries.length ? (
            categoryEntries.map(([category, amount], index) => (
              <div className="spending-legend-row" key={category}>
                <span className="spending-dot" style={{ background: CATEGORY_COLORS[index] }} />
                <span className="min-w-0 flex-1 truncate">{translateCategory(category, t)}</span>
                <strong>{expenses ? Math.round((amount / expenses) * 100) : 0}%</strong>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">{t("home.addExpenseHint")}</p>
          )}
        </div>
      </div>
    </section>
  );
}
