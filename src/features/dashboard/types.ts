export type DashboardMetrics = {
  activeAccountsCount: number;
  totalBalance: number;
  income: number;
  expenses: number;
  transfers: number;
  balanceGrowth: number | null;
  spendingChange: number | null;
  categoryEntries: [string, number][];
  categoryGradient: string;
};

export const CATEGORY_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
];
