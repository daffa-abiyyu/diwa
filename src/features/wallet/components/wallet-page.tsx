"use client";

import { motion } from "motion/react";
import {
  CalendarDays,
  ChevronDown,
  CreditCard,
  FileText,
  Landmark,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { WalletTabs } from "@/components/layout/wallet-tabs";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import { CurrencyInput } from "@/components/ui/currency-input";
import { translateCategory } from "@/lib/i18n/categories";
import { listContainer, listItem } from "@/lib/motion";
import type { Account, Transaction } from "@/lib/types/wallet";
import type { WalletView } from "@/stores/wallet-ui-store";
import { TransactionList } from "@/features/transactions/components/transaction-list";
import type { TransactionFilters } from "@/features/transactions/hooks/use-transaction-filters";

type WalletPageProps = {
  view: "accounts" | "transactions";
  onNavigate: (view: WalletView) => void;
  accounts: Account[];
  activeAccounts: Account[];
  archivedAccounts: Account[];
  totalBalance: number;
  transactions: Transaction[];
  filters: TransactionFilters;
  showArchivedAccounts: boolean;
  onToggleArchived: () => void;
  onAddTransaction: () => void;
  onAddAccount: () => void;
  onSelectAccount: (account: Account) => void;
  onSelectTransaction: (transaction: Transaction) => void;
};

/** Wallet view: account list and transaction history (tabbed). State lives in the app shell. */
export function WalletPage({
  view,
  onNavigate,
  accounts,
  activeAccounts,
  archivedAccounts,
  totalBalance,
  transactions,
  filters,
  showArchivedAccounts,
  onToggleArchived,
  onAddTransaction,
  onAddAccount,
  onSelectAccount,
  onSelectTransaction,
}: WalletPageProps) {
  const { rupiah } = useFormat();
  const { t } = useTranslation();
  const {
    search, setSearch, typeFilter, setTypeFilter, accountFilter, setAccountFilter,
    categoryFilter, setCategoryFilter, dateFilter, setDateFilter, dateFrom, setDateFrom,
    dateTo, setDateTo, minAmount, setMinAmount, maxAmount, setMaxAmount, sortBy, setSortBy,
    filteredTransactions,
  } = filters;

  return (
    <>
      <WalletTabs view={view} onNavigate={onNavigate} />

      {view === "transactions" && (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="surface-card p-4 sm:p-6"
      >
        <PageHeader
          title={t("wallet.history")}
          titleTag="h2"
          titleClassName="section-title"
          description={t("wallet.historyDesc")}
          descriptionClassName="mt-1 text-xs text-muted-foreground"
          action={
            <button
              onClick={onAddTransaction}
              className="primary-button"
            >
              <Plus size={16} />
              {t("wallet.addTransaction")}
            </button>
          }
        />
        <div className="mb-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <label className="search-field sm:col-span-2">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("wallet.searchPlaceholder")}
            />
          </label>
          <label className="filter-button">
            <SlidersHorizontal size={15} />
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
            >
              <option value="all">{t("filter.allTypes")}</option>
              <option value="expense">
                {t("filter.expenses")}
              </option>
              <option value="income">{t("filter.income")}</option>
              <option value="transfer">
                {t("filter.transfer")}
              </option>
            </select>
            <ChevronDown size={13} />
          </label>
          <label className="filter-button">
            <Landmark size={15} />
            <select
              value={accountFilter}
              onChange={(event) =>
                setAccountFilter(event.target.value)
              }
            >
              <option value="all">{t("filter.allAccounts")}</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.name}>
                  {account.name}
                </option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>
          <label className="filter-button">
            <FileText size={15} />
            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="all">
                {t("filter.allCategories")}
              </option>
              {Array.from(
                new Set(transactions.map((item) => item.category)),
              ).map((category) => (
                <option key={category} value={category}>
                  {translateCategory(category, t)}
                </option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>
          <label className="filter-button">
            <CalendarDays size={15} />
            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value)
              }
            >
              <option value="all">{t("filter.allTime")}</option>
              <option value="week">{t("filter.week")}</option>
              <option value="month">{t("filter.month")}</option>
              <option value="year">{t("filter.year")}</option>
              <option value="custom">{t("filter.custom")}</option>
            </select>
            <ChevronDown size={13} />
          </label>
          <label className="filter-button">
            <span className="text-micro">{t("filter.min")}</span>
            <CurrencyInput
            bare
            aria-label={t("filter.minAria")}
            value={minAmount ? Number(minAmount) : undefined}
            onValueChange={(next) => setMinAmount(next === undefined ? "" : String(next))}
          />
          </label>
          <label className="filter-button">
            <span className="text-micro">{t("filter.max")}</span>
            <CurrencyInput
            bare
            aria-label={t("filter.maxAria")}
            value={maxAmount ? Number(maxAmount) : undefined}
            onValueChange={(next) => setMaxAmount(next === undefined ? "" : String(next))}
          />
          </label>
          <label className="filter-button">
            <select
              aria-label={t("filter.sort")}
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="newest">{t("filter.newest")}</option>
              <option value="oldest">{t("filter.oldest")}</option>
              <option value="largest">{t("filter.largest")}</option>
              <option value="smallest">
                {t("filter.smallest")}
              </option>
            </select>
            <ChevronDown size={13} />
          </label>
        </div>
        {dateFilter === "custom" && (
          <div className="mb-5 grid gap-2 sm:grid-cols-2">
            <label className="form-label">
              {t("filter.from")}
              <input
                type="date"
                value={dateFrom}
                onChange={(event) =>
                  setDateFrom(event.target.value)
                }
                className="form-input"
              />
            </label>
            <label className="form-label">
              {t("filter.to")}
              <input
                type="date"
                value={dateTo}
                onChange={(event) => setDateTo(event.target.value)}
                className="form-input"
              />
            </label>
          </div>
        )}
        <TransactionList
          transactions={filteredTransactions}
          onSelect={onSelectTransaction}
        />
      </motion.section>
      )}

      {view === "accounts" && (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        <PageHeader
          title={t("wallet.accounts")}
          titleTag="h2"
          titleClassName="section-title"
          description={t("nav.wallet")}
          descriptionClassName="mt-1 text-sm text-muted-foreground"
          action={
            <button
              onClick={onAddAccount}
              className="primary-button"
            >
              <Plus size={16} />
              {t("wallet.addAccount")}
            </button>
          }
        />
        <div className="mb-5 surface-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-sm text-muted-foreground">
              {t("wallet.totalBalance")}
            </p>
            <p className="mt-1 font-mono text-2xl font-bold">
              {rupiah(totalBalance)}
            </p>
          </div>
          <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary-ink">
            <CreditCard size={21} />
          </div>
        </div>
        <motion.div
          className="grid gap-4 md:grid-cols-2"
          variants={listContainer}
          initial="hidden"
          animate="show"
          key={showArchivedAccounts ? "archived" : "active"}
        >
          {(showArchivedAccounts
            ? archivedAccounts
            : activeAccounts
          ).map((account) => (
            <motion.div
              key={account.id}
              role="button"
              tabIndex={0}
              variants={listItem}
              layout
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectAccount(account)}
              className="surface-card relative overflow-hidden p-5 cursor-pointer"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1.5 bg-linear-to-r ${account.color}`}
              />
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex size-11 items-center justify-center rounded-xl bg-linear-to-br ${account.color} text-primary-foreground`}
                  >
                    <Landmark size={20} />
                  </div>
                  <div>
                    <p className="font-bold">{account.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {account.type} · {account.provider}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-success/10 px-2.5 py-1 text-micro font-bold text-success dark:text-success">
                  {account.archived
                    ? t("wallet.archived")
                    : t("wallet.active")}
                </span>
              </div>
              <div className="mt-6">
                <p className="text-xs text-muted-foreground">
                  {t("wallet.currentBalance")}
                </p>
                <p className="mt-1 font-mono text-2xl font-bold">
                  {rupiah(account.balance)}
                </p>
              </div>
              <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                {t("wallet.cardHint")}
              </div>
            </motion.div>
          ))}
        </motion.div>
        <button
          onClick={onToggleArchived}
          className="mt-4 mr-3 text-xs font-semibold text-muted-foreground hover:text-primary-ink"
        >
          {showArchivedAccounts
            ? t("wallet.viewActive")
            : t("wallet.viewArchived", {
                count: archivedAccounts.length,
              })}
        </button>
        <button
          onClick={onAddAccount}
          className="mt-4 flex min-h-24 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-outline text-sm font-semibold text-muted-foreground hover:border-primary hover:text-primary-ink"
        >
          <Plus size={17} />
          {t("wallet.addAccountNew")}
        </button>
      </motion.section>
      )}
    </>
  );
}
