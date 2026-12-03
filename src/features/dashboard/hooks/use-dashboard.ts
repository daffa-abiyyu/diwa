"use client";

import { useMemo } from "react";
import type { Account, Transaction } from "@/lib/types/wallet";
import type { ReportPeriod } from "@/features/reports/types";
import { today } from "@/lib/utils/date";
import { computeDashboardMetrics } from "../services/dashboard.service";

export function useDashboardMetrics(
  accounts: Account[],
  transactions: Transaction[],
  period: ReportPeriod,
) {
  return useMemo(
    () => computeDashboardMetrics(accounts, transactions, period, today),
    [accounts, transactions, period],
  );
}
