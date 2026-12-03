"use client";

import { DesktopHeader } from "@/components/layout/desktop-header";
import type { Transaction, TransactionType } from "@/lib/types/wallet";
import type { WalletView } from "@/stores/wallet-ui-store";
import { ReportPeriodFilter } from "@/features/reports/components/report-period-filter";
import type { ReportPeriod } from "@/features/reports/types";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import type { DashboardMetrics } from "../types";
import { FinancialInsight } from "./financial-insight";
import { FinancialSummary } from "./financial-summary";
import { QuickActions } from "./quick-actions";
import { SpendingOverview } from "./spending-overview";
import { SpendingVsIncome } from "./spending-vs-income";
import { TotalBalanceCard } from "./total-balance-card";

type DashboardPageProps = {
  userId: string;
  displayName?: string | null;
  email?: string | null;
  metrics: DashboardMetrics;
  period: ReportPeriod;
  onPeriodChange: (period: ReportPeriod) => void;
  transactions: Transaction[];
  showBalance: boolean;
  onToggleBalance: (visible: boolean) => void;
  onNavigate: (view: WalletView) => void;
  onAddTransaction: (type: TransactionType) => void;
  onSelectTransaction: (transaction: Transaction) => void;
};

/** Dashboard view. All state and data come from the app shell; this file only renders. */
export function DashboardPage({
  userId,
  displayName,
  email,
  metrics,
  period,
  onPeriodChange,
  transactions,
  showBalance,
  onToggleBalance,
  onNavigate,
  onAddTransaction,
  onSelectTransaction,
}: DashboardPageProps) {
  const { income, expenses, transfers } = metrics;
  return (
    <>
      <DesktopHeader
        userId={userId}
        displayName={displayName}
        email={email}
        onNavigate={onNavigate}
        onProfile={() => onNavigate("settings")}
      />
      <div className="dashboard-layout">
        <div className="dashboard-col">
          <TotalBalanceCard
            totalBalance={metrics.totalBalance}
            balanceGrowth={metrics.balanceGrowth}
            activeAccountsCount={metrics.activeAccountsCount}
            showBalance={showBalance}
            onToggleBalance={onToggleBalance}
            onOpenWallet={() => onNavigate("accounts")}
          />
          <QuickActions onAddTransaction={onAddTransaction} onNavigate={onNavigate} />
          <ReportPeriodFilter value={period} onChange={onPeriodChange} className="dashboard-period" />
          <FinancialSummary income={income} expenses={expenses} transfers={transfers} />
          <SpendingVsIncome income={income} expenses={expenses} showAmounts={showBalance} />
          <SpendingOverview
            variant="dashboard"
            expenses={expenses}
            categoryEntries={metrics.categoryEntries}
            categoryGradient={metrics.categoryGradient}
            showAmounts={showBalance}
            onOpenReports={() => onNavigate("reports")}
          />
        </div>
        <div className="dashboard-col dashboard-col-side">
          <FinancialInsight expenses={expenses} spendingChange={metrics.spendingChange} />
          <TransactionList
            recent
            transactions={transactions.slice(0, 5)}
            onSelect={onSelectTransaction}
            onViewAll={() => onNavigate("transactions")}
          />
        </div>
      </div>
    </>
  );
}
