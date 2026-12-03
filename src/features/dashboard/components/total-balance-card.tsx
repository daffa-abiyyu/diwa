"use client";

import { ArrowDown, ArrowUp, ChevronRight, Eye, EyeOff } from "lucide-react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";

type TotalBalanceCardProps = {
  totalBalance: number;
  balanceGrowth: number | null;
  activeAccountsCount: number;
  showBalance: boolean;
  onToggleBalance: (visible: boolean) => void;
  onOpenWallet: () => void;
};

export function TotalBalanceCard({
  totalBalance,
  balanceGrowth,
  activeAccountsCount,
  showBalance,
  onToggleBalance,
  onOpenWallet,
}: TotalBalanceCardProps) {
  const { rupiah } = useFormat();
  const { t } = useTranslation();
  return (
    <section className="dashboard-balance-card">
      <div className="dashboard-balance-copy">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="balance-eye"
            onClick={() => onToggleBalance(!showBalance)}
            aria-label={showBalance ? t("home.hideBalance") : t("home.showBalance")}
          >
            {showBalance ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
          <button type="button" className="balance-card-label" onClick={onOpenWallet}>
            {t("home.totalBalance")} <ChevronRight className="ml-1" size={16} />
          </button>
        </div>
        <p className="balance-amount font-mono sensitive-value">
          {showBalance ? rupiah(totalBalance) : "Rp ••••••••"}
        </p>
        {balanceGrowth !== null && showBalance ? (
          <p className="balance-delta">
            <span className={`delta-pill ${balanceGrowth >= 0 ? "up" : "down"}`}>
              {balanceGrowth >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
              {balanceGrowth >= 0 ? "+" : "−"}
              {Math.abs(balanceGrowth).toFixed(1)}%
            </span>
            {t("home.vsLastMonth")}
          </p>
        ) : (
          <p className="balance-card-subline">
            {t("home.acrossAccounts", { count: activeAccountsCount })}
          </p>
        )}
      </div>
      <svg className="balance-sparkline" viewBox="0 0 180 100" fill="none" aria-hidden="true">
        <path
          d="M4 82C24 72 29 40 49 53s28 19 45 4 28 13 48-9 20-17 33-39"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="175" cy="9" r="7" fill="currentColor" stroke="white" strokeWidth="3" />
      </svg>
    </section>
  );
}
