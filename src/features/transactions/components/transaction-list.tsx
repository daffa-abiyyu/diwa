"use client";

import { motion } from "motion/react";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, FileText } from "lucide-react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import { translateCategory } from "@/lib/i18n/categories";
import { listContainer, listItem } from "@/lib/motion";
import { today } from "@/lib/utils/date";
import type { Transaction } from "@/lib/types/wallet";

export function TransactionList({
  transactions,
  onSelect,
  onViewAll,
  recent = false,
  title,
  description,
}: {
  transactions: Transaction[];
  onSelect: (item: Transaction) => void;
  onViewAll?: () => void;
  recent?: boolean;
  title?: string;
  description?: string;
}) {
  const { rupiah, shortDate, timeLabel } = useFormat();
  const { t } = useTranslation();
  const groups = transactions.reduce<Record<string, Transaction[]>>(
    (result, item) => {
      (result[item.date] ||= []).push(item);
      return result;
    },
    {},
  );
  return (
    <section
      className={recent ? "recent-transactions" : "surface-card p-4 sm:p-6"}
    >
      <div className="recent-head mb-4 flex items-center justify-between">
        <div>
          <h2 className="section-title">
            {title ?? (recent ? t("home.recent") : t("tx.latest"))}
          </h2>
          {!recent && (
            <p className="mt-1 text-xs text-muted-foreground">
              {description ?? t("tx.latestDesc")}
            </p>
          )}
        </div>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs font-bold text-primary-ink hover:underline"
          >
            {recent ? t("tx.viewAllArrow") : t("common.viewAll")}
          </button>
        )}
      </div>
      {transactions.length ? (
        <motion.div variants={listContainer} initial="hidden" animate="show">
          {Object.entries(groups).map(([date, items]) => (
            <div key={date} className="mb-3 last:mb-0">
              <div className="transaction-group-head flex items-center justify-between border-b border-border pb-2 text-caption font-bold text-muted-foreground">
                <span>{date === today ? t("tx.today") : shortDate(date)}</span>
                <span>{t("tx.count", { count: items.length })}</span>
              </div>
              <div className="divide-y divide-border">
                {items.map((item) => (
                  <motion.button
                    key={item.id}
                    variants={listItem}
                    layout
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onSelect(item)}
                    className="transaction-row w-full text-left"
                  >
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.type === "income" ? "bg-success/10 text-success dark:text-success" : item.type === "transfer" ? "bg-primary/10 text-primary-ink" : "bg-destructive/10 text-destructive dark:text-destructive"}`}
                    >
                      {item.type === "income" ? (
                        <ArrowDownLeft size={18} />
                      ) : item.type === "transfer" ? (
                        <ArrowLeftRight size={17} />
                      ) : (
                        <ArrowUpRight size={18} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {item.title}
                      </span>
                      <span className="mt-1 block truncate text-caption text-muted-foreground">
                        {recent ? (
                          <>
                            {item.type === "income"
                              ? t("type.income")
                              : item.type === "transfer"
                                ? t("type.transfer")
                                : t("type.expense")}{" "}
                            ·{" "}
                            {item.date === today
                              ? t("tx.today")
                              : shortDate(item.date)}
                            {timeLabel(item.createdAt)
                              ? `, ${timeLabel(item.createdAt)}`
                              : ""}
                          </>
                        ) : (
                          <>
                            {translateCategory(item.category, t)} ·{" "}
                            {item.account}
                            {item.toAccount
                              ? ` → ${item.toAccount}`
                              : ""} · {shortDate(item.date)}
                          </>
                        )}
                      </span>
                    </span>
                    <span className="text-right">
                      <span
                        className={`block whitespace-nowrap font-mono text-sm font-bold ${item.type === "income" ? "text-success dark:text-success" : item.type === "expense" ? "text-destructive dark:text-destructive" : ""}`}
                      >
                        {item.type === "income"
                          ? "+"
                          : item.type === "expense"
                            ? "−"
                            : ""}
                        {rupiah(item.amount)}
                      </span>
                      <span className="mt-1 block text-micro text-muted-foreground">
                        {item.syncStatus === "Pending"
                          ? t("tx.pendingSync")
                          : t("tx.synced")}
                      </span>
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      ) : (
        <div className="py-12 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <FileText size={20} />
          </div>
          <p className="mt-3 text-sm font-semibold">{t("tx.emptyTitle")}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("tx.emptyDesc")}
          </p>
        </div>
      )}
    </section>
  );
}
