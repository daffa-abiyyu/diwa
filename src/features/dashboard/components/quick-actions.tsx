"use client";

import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ChartNoAxesColumn,
  Landmark,
  ReceiptText,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "@/components/providers/language-provider";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { TransactionType } from "@/lib/types/wallet";
import type { WalletView } from "@/stores/wallet-ui-store";

type QuickActionsProps = {
  /** Opens the existing shared transaction form with the type pre-selected. */
  onAddTransaction: (type: TransactionType) => void;
  onNavigate: (view: WalletView) => void;
};

type Shortcut = {
  id: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  tone: "success" | "destructive" | "info" | "primary";
  run: () => void;
};

export function QuickActions({ onAddTransaction, onNavigate }: QuickActionsProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();

  const shortcuts: Shortcut[] = [
    { id: "income", labelKey: "qa.addIncome", icon: ArrowDownLeft, tone: "success", run: () => onAddTransaction("income") },
    { id: "expense", labelKey: "qa.addExpense", icon: ArrowUpRight, tone: "destructive", run: () => onAddTransaction("expense") },
    { id: "transfer", labelKey: "qa.transfer", icon: ArrowLeftRight, tone: "info", run: () => onAddTransaction("transfer") },
    { id: "accounts", labelKey: "qa.accounts", icon: Landmark, tone: "primary", run: () => onNavigate("accounts") },
    { id: "transactions", labelKey: "qa.transactions", icon: ReceiptText, tone: "primary", run: () => onNavigate("transactions") },
    { id: "reports", labelKey: "qa.reports", icon: ChartNoAxesColumn, tone: "primary", run: () => onNavigate("reports") },
  ];

  return (
    <section className="quick-access" aria-labelledby="quick-access-title">
      <h2 id="quick-access-title" className="section-title mb-3">
        {t("qa.title")}
      </h2>
      <div className="quick-access-grid">
        {shortcuts.map(({ id, labelKey, icon: Icon, tone, run }) => (
          <motion.button
            key={id}
            type="button"
            className="quick-tile"
            data-tone={tone}
            onClick={run}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
          >
            <span className="quick-tile-icon" aria-hidden="true">
              <Icon size={19} strokeWidth={2.4} />
            </span>
            <span className="quick-tile-label">{t(labelKey)}</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
