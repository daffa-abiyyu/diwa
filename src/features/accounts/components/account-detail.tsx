"use client";

import { Landmark } from "lucide-react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import { NeoSheet } from "@/components/layout/neo-sheet";
import { translateAccountType } from "@/lib/i18n/categories";
import type { Account, Transaction } from "@/lib/types/wallet";

export function AccountDetail({
  account,
  transactions,
  onClose,
  onEdit,
  onArchive,
}: {
  account: Account;
  transactions: Transaction[];
  onClose: () => void;
  onEdit: () => void;
  onArchive: () => void;
}) {
  const { rupiah } = useFormat();
  const { t } = useTranslation();
  const income = transactions
    .filter((item) => item.type === "income" && item.account === account.name)
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter((item) => item.type === "expense" && item.account === account.name)
    .reduce((sum, item) => sum + item.amount, 0);
  const transfers = transactions.filter((item) => item.type === "transfer");
  const transferIn = transfers
    .filter((item) => item.toAccount === account.name)
    .reduce((sum, item) => sum + item.amount, 0);
  const transferOut = transfers
    .filter((item) => item.account === account.name)
    .reduce((sum, item) => sum + item.amount, 0);
  return (
    <NeoSheet title={t("acct.detail")} onClose={onClose}>
      <div className="text-center">
        <span
          className={`mx-auto flex size-14 items-center justify-center rounded-2xl bg-linear-to-br ${account.color} text-primary-foreground`}
        >
          <Landmark size={24} />
        </span>
        <h3 className="mt-3 font-bold">{account.name}</h3>
        <p className="text-xs text-muted-foreground">
          {translateAccountType(account.type, t)} · {account.provider}
        </p>
        <p className="mt-3 font-mono text-3xl font-bold">
          {rupiah(account.balance)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("wallet.currentBalance")}
        </p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-muted/70 p-3">
          <p className="text-micro text-muted-foreground">
            {t("acct.openingBalance")}
          </p>
          <p className="mt-1 font-mono text-sm font-bold">
            {rupiah(
              account.balance - income + expenses - transferIn + transferOut,
            )}
          </p>
        </div>
        <div className="rounded-xl bg-muted/70 p-3">
          <p className="text-micro text-muted-foreground">
            {t("acct.incomeExpenses")}
          </p>
          <p className="mt-1 text-xs font-bold">
            {rupiah(income)} · {rupiah(expenses)}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-border p-3 text-xs">
        <span className="text-muted-foreground">{t("acct.transferInOut")}</span>
        <span className="font-semibold">
          {rupiah(transferIn)} / {rupiah(transferOut)}
        </span>
      </div>
      <div className="mt-5">
        <p className="mb-2 text-xs font-bold">{t("acct.transactions")}</p>
        <div className="max-h-40 divide-y divide-border overflow-y-auto rounded-xl border border-border px-3">
          {transactions.length ? (
            transactions.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 py-2.5 text-xs"
              >
                <span className="truncate">{item.title}</span>
                <span className="shrink-0 font-mono font-bold">
                  {rupiah(item.amount)}
                </span>
              </div>
            ))
          ) : (
            <p className="py-4 text-center text-xs text-muted-foreground">
              {t("acct.noTransactions")}
            </p>
          )}
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <button onClick={onEdit} className="secondary-button flex-1">
          {t("acct.editBtn")}
        </button>
        <button onClick={onArchive} className="secondary-button flex-1">
          {account.archived ? t("acct.restore") : t("acct.archive")}
        </button>
      </div>
    </NeoSheet>
  );
}
