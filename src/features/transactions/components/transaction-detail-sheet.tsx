"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from "lucide-react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import { NeoSheet } from "@/components/layout/neo-sheet";
import { translateCategory, translatePayment } from "@/lib/i18n/categories";
import type { Transaction } from "@/lib/types/wallet";

export function TransactionDetail({
  transaction,
  onClose,
  onEdit,
  onDelete,
}: {
  transaction: Transaction;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { rupiah, shortDate, dateTime } = useFormat();
  const { t } = useTranslation();
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <NeoSheet title={t("txd.title")} onClose={onClose}>
      <div className="text-center">
        <span
          className={`mx-auto flex size-14 items-center justify-center rounded-2xl ${transaction.type === "income" ? "bg-success/10 text-success" : transaction.type === "transfer" ? "bg-primary/10 text-primary-ink" : "bg-destructive/10 text-destructive"}`}
        >
          {transaction.type === "income" ? (
            <ArrowDownLeft size={24} />
          ) : transaction.type === "transfer" ? (
            <ArrowLeftRight size={22} />
          ) : (
            <ArrowUpRight size={24} />
          )}
        </span>
        <p className="mt-3 text-sm text-muted-foreground">
          {transaction.title}
        </p>
        <p className="mt-1 font-mono text-3xl font-bold">
          {transaction.type === "income"
            ? "+"
            : transaction.type === "expense"
              ? "−"
              : ""}
          {rupiah(transaction.amount)}
        </p>
        <span className="mt-3 inline-flex rounded-full bg-success/10 px-3 py-1 text-caption font-semibold text-success dark:text-success">
          {transaction.syncStatus === "Pending"
            ? t("tx.pendingSync")
            : t("tx.synced")}
        </span>
      </div>
      <div className="mt-6 divide-y divide-border rounded-xl border border-border px-4">
        <DetailRow
          label={t("txd.type")}
          value={
            transaction.type === "income"
              ? t("type.income")
              : transaction.type === "expense"
                ? t("type.expense")
                : t("type.transfer")
          }
        />
        <DetailRow
          label={t("txd.category")}
          value={translateCategory(transaction.category, t)}
        />
        <DetailRow
          label={t("txd.accounts")}
          value={
            transaction.toAccount
              ? `${transaction.account} → ${transaction.toAccount}`
              : transaction.account
          }
        />
        <DetailRow label={t("txd.date")} value={shortDate(transaction.date)} />
        {transaction.createdAt && (
          <DetailRow
            label={t("txd.created")}
            value={dateTime(transaction.createdAt)}
          />
        )}
        {transaction.updatedAt && (
          <DetailRow
            label={t("txd.updated")}
            value={dateTime(transaction.updatedAt)}
          />
        )}
        {transaction.paymentMethod && (
          <DetailRow
            label={t("txd.payment")}
            value={translatePayment(transaction.paymentMethod, t)}
          />
        )}
        {transaction.items?.map((item, index) => (
          <DetailRow
            key={index}
            label={`${item.name} × ${item.quantity}`}
            value={rupiah(item.unitPrice * item.quantity)}
          />
        ))}
        {transaction.receiptName && (
          <DetailRow label={t("txd.receipt")} value={transaction.receiptName} />
        )}
        {transaction.note && (
          <DetailRow label={t("txd.note")} value={transaction.note} />
        )}
      </div>
      {confirmDelete ? (
        <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm font-semibold">{t("txd.deleteTitle")}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("txd.deleteDesc")}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              className="secondary-button flex-1"
              onClick={() => setConfirmDelete(false)}
            >
              {t("common.cancel")}
            </button>
            <button
              className="rounded-xl bg-destructive px-4 py-2 text-sm font-bold text-primary-foreground"
              onClick={onDelete}
            >
              {t("common.delete")}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex gap-3">
          <button onClick={onEdit} className="secondary-button flex-1">
            {t("txd.edit")}
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            className="rounded-xl border border-destructive/30 px-4 text-sm font-semibold text-destructive hover:bg-destructive/5"
          >
            {t("common.delete")}
          </button>
        </div>
      )}
    </NeoSheet>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  );
}
