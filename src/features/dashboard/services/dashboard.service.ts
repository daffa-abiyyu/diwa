import { format, parseISO, subMonths } from "date-fns";
import type { Account, Transaction } from "@/lib/types/wallet";
import { filterByPeriod } from "@/features/reports/services/report.service";
import type { ReportPeriod } from "@/features/reports/types";
import { CATEGORY_COLORS, type DashboardMetrics } from "../types";

/**
 * Pure aggregation of wallet data for the dashboard and reports. The formulas are
 * identical to the ones that previously lived inline in app-shell.tsx.
 * Transfers are summed separately and never counted as income or expense.
 */
export function computeDashboardMetrics(
  accounts: Account[],
  transactions: Transaction[],
  period: ReportPeriod,
  today: string,
): DashboardMetrics {
  const activeAccounts = accounts.filter((account) => !account.archived);
  const totalBalance = activeAccounts.reduce((sum, account) => sum + account.balance, 0);
  const periodTransactions = filterByPeriod(transactions, period, today);
  const sum = (type: Transaction["type"]) =>
    periodTransactions
      .filter((item) => item.type === type)
      .reduce((total, item) => total + item.amount, 0);
  const income = sum("income");
  const expenses = sum("expense");
  const transfers = sum("transfer");

  const monthKey = today.slice(0, 7);
  const lastMonthKey = format(subMonths(parseISO(`${monthKey}-01T00:00:00`), 1), "yyyy-MM");
  const sumByType = (type: Transaction["type"], from: string, to: string) =>
    transactions
      .filter((item) => item.type === type && item.date >= from && item.date <= to)
      .reduce((total, item) => total + item.amount, 0);
  const monthIncome = sumByType("income", `${monthKey}-01`, today);
  const monthExpenses = sumByType("expense", `${monthKey}-01`, today);
  const lastMonthExpensesSamePeriod = sumByType(
    "expense",
    `${lastMonthKey}-01`,
    `${lastMonthKey}-${today.slice(8, 10)}`,
  );
  const previousBalance = totalBalance - (monthIncome - monthExpenses);
  const balanceGrowth =
    previousBalance > 0 && (monthIncome > 0 || monthExpenses > 0)
      ? ((totalBalance - previousBalance) / previousBalance) * 100
      : null;
  const spendingChange =
    lastMonthExpensesSamePeriod > 0
      ? Math.round(
          ((monthExpenses - lastMonthExpensesSamePeriod) / lastMonthExpensesSamePeriod) * 100,
        )
      : null;

  const expenseCategories = periodTransactions
    .filter((item) => item.type === "expense")
    .reduce<Record<string, number>>((totals, item) => {
      totals[item.category] = (totals[item.category] || 0) + item.amount;
      return totals;
    }, {});
  const sortedCategories: [string, number][] = Object.entries(expenseCategories).sort(
    (a, b) => b[1] - a[1],
  );
  const categoryEntries: [string, number][] =
    sortedCategories.length > 4
      ? [
          ...sortedCategories.slice(0, 3),
          ["Others", sortedCategories.slice(3).reduce((total, [, amount]) => total + amount, 0)],
        ]
      : sortedCategories;
  const categoryGradient = categoryEntries
    .reduce<{ stops: string[]; end: number }>(
      (result, [, amount], index) => {
        const next = result.end + (expenses ? amount / expenses : 0) * 100;
        result.stops.push(`${CATEGORY_COLORS[index]} ${result.end}% ${next}%`);
        result.end = next;
        return result;
      },
      { stops: [], end: 0 },
    )
    .stops.join(", ");

  return {
    activeAccountsCount: activeAccounts.length,
    totalBalance,
    income,
    expenses,
    transfers,
    balanceGrowth,
    spendingChange,
    categoryEntries,
    categoryGradient,
  };
}
