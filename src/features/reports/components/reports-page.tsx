"use client";

import { CashFlowCard } from "@/components/layout/cash-flow-card";
import { PageHeader } from "@/components/layout/page-header";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import { FinancialInsight } from "@/features/dashboard/components/financial-insight";
import { FinancialSummary } from "@/features/dashboard/components/financial-summary";
import { SpendingOverview } from "@/features/dashboard/components/spending-overview";
import type { DashboardMetrics } from "@/features/dashboard/types";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import type { Transaction } from "@/lib/types/wallet";
import { today } from "@/lib/utils/date";
import { filterByPeriod } from "../services/report.service";
import type { ReportPeriod } from "../types";
import { ReportPeriodFilter } from "./report-period-filter";

type ReportsPageProps = {
  metrics: DashboardMetrics;
  period: ReportPeriod;
  onPeriodChange: (period: ReportPeriod) => void;
  /** All transactions; the page narrows the list to the selected period. */
  transactions: Transaction[];
  showAmounts: boolean;
  onSelectTransaction: (transaction: Transaction) => void;
};

export function ReportsPage({
  metrics,
  period,
  onPeriodChange,
  transactions,
  showAmounts,
  onSelectTransaction,
}: ReportsPageProps) {
  const { t } = useTranslation();
  const { rupiah } = useFormat();
  const periodTransactions = filterByPeriod(transactions, period, today);
  return (
    <section className="reports-page">
      <PageHeader
        eyebrow={t("reports.eyebrow")}
        title={t("reports.title")}
        description={t("reports.desc")}
      />
      <ReportPeriodFilter value={period} onChange={onPeriodChange} className="dashboard-period" />
      <FinancialSummary income={metrics.income} expenses={metrics.expenses} transfers={metrics.transfers} />
      <SpendingOverview
        variant="reports"
        expenses={metrics.expenses}
        categoryEntries={metrics.categoryEntries}
        categoryGradient={metrics.categoryGradient}
        showAmounts={showAmounts}
      />
      <FinancialInsight simple expenses={metrics.expenses} />
      <CashFlowCard
        transactions={transactions}
        baseDate={today}
        showAmounts={showAmounts}
        formatMoney={rupiah}
      />
      <TransactionList
        transactions={periodTransactions}
        title={t("reports.periodTransactions")}
        description={t("reports.periodTransactionsDesc")}
        onSelect={onSelectTransaction}
      />
    </section>
  );
}
