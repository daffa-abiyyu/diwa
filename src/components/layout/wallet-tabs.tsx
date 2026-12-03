"use client";

import type { CSSProperties } from "react";
import { motion } from "motion/react";
import type { WalletView } from "@/stores/wallet-ui-store";
import { useTranslation } from "@/components/providers/language-provider";

// Segmented control shown at the top of the Wallet page:
// Accounts (view "accounts") and Transaction history (view "transactions").
export function WalletTabs({
  view,
  onNavigate,
}: {
  view: WalletView;
  onNavigate: (view: WalletView) => void;
}) {
  const { t } = useTranslation();
  const tabs = [
    { id: "accounts", label: t("wallet.accounts") },
    { id: "transactions", label: t("wallet.history") },
  ] as const;

  return (
    <div
      role="tablist"
      style={{ "--segments": 2 } as CSSProperties}
      aria-label={t("nav.wallet")}
      className="segmented-control mb-5"
    >
      {tabs.map((tab) => {
        const selected = view === tab.id;
        return (
          <motion.button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onNavigate(tab.id)}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={`segmented-control-item neo-button ${selected ? "active" : ""}`}
          >
            {selected && (
              <motion.span
                layoutId="walletTabIndicator"
                className="segmented-control-indicator"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <span className="segmented-control-label">{tab.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
