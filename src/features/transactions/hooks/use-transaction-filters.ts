"use client";

import { useMemo, useState } from "react";
import type { Transaction } from "@/lib/types/wallet";
import { today } from "@/lib/utils/date";

/**
 * Wallet transaction-history filters. Filtering and sorting rules are the ones that
 * previously lived inline in app-shell.tsx. The hook is called by the app shell so the
 * filter state survives switching between pages, exactly as before.
 */
export function useTransactionFilters(transactions: Transaction[]) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [accountFilter, setAccountFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const filteredTransactions = useMemo(
    () =>
      transactions
        .filter((item) => {
          const matchesSearch = `${item.title} ${item.category} ${item.account} ${item.toAccount || ""}`
            .toLowerCase()
            .includes(search.toLowerCase());
          const matchesType = typeFilter === "all" || item.type === typeFilter;
          const matchesAccount =
            accountFilter === "all" ||
            item.account === accountFilter ||
            item.toAccount === accountFilter;
          const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
          const matchesMin = !minAmount || item.amount >= Number(minAmount);
          const matchesMax = !maxAmount || item.amount <= Number(maxAmount);
          const age = Math.floor(
            (Date.parse(`${today}T00:00:00+07:00`) - Date.parse(`${item.date}T00:00:00+07:00`)) /
              86_400_000,
          );
          const matchesDate =
            dateFilter === "all" ||
            (dateFilter === "week" && age >= 0 && age <= 7) ||
            (dateFilter === "month" && item.date.slice(0, 7) === today.slice(0, 7)) ||
            (dateFilter === "year" && item.date.slice(0, 4) === today.slice(0, 4)) ||
            (dateFilter === "custom" &&
              (!dateFrom || item.date >= dateFrom) &&
              (!dateTo || item.date <= dateTo));
          return (
            matchesSearch &&
            matchesType &&
            matchesAccount &&
            matchesCategory &&
            matchesMin &&
            matchesMax &&
            matchesDate
          );
        })
        .sort((a, b) =>
          sortBy === "oldest"
            ? a.date.localeCompare(b.date)
            : sortBy === "largest"
              ? b.amount - a.amount
              : sortBy === "smallest"
                ? a.amount - b.amount
                : b.date.localeCompare(a.date),
        ),
    [
      transactions,
      search,
      typeFilter,
      accountFilter,
      categoryFilter,
      dateFilter,
      dateFrom,
      dateTo,
      minAmount,
      maxAmount,
      sortBy,
    ],
  );

  return {
    search, setSearch,
    typeFilter, setTypeFilter,
    accountFilter, setAccountFilter,
    categoryFilter, setCategoryFilter,
    dateFilter, setDateFilter,
    dateFrom, setDateFrom,
    dateTo, setDateTo,
    minAmount, setMinAmount,
    maxAmount, setMaxAmount,
    sortBy, setSortBy,
    filteredTransactions,
  };
}

export type TransactionFilters = ReturnType<typeof useTransactionFilters>;
