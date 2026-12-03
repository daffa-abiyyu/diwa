"use client";

import { motion } from "framer-motion";
import {
  Home,
  Wallet,
  Plus,
  ChartNoAxesColumn,
  Settings,
} from "lucide-react";
import type { WalletView } from "@/stores/wallet-ui-store";

type MobileNavigationProps = {
  activeView: WalletView;
  onNavigate: (view: WalletView) => void;
  onAddTransaction: () => void;
};

const tabs = [
  { id: "overview" as const, label: "Home", icon: Home },
  { id: "accounts" as const, label: "Wallet", icon: Wallet },
  { id: "reports" as const, label: "Reports", icon: ChartNoAxesColumn },
  { id: "settings" as const, label: "Settings", icon: Settings },
];

export function MobileNavigation({
  activeView,
  onNavigate,
  onAddTransaction,
}: MobileNavigationProps) {
  return (
    <nav
      aria-label="Main navigation"
      className="wallet-bottom-nav md:hidden"
    >
      {tabs.slice(0, 2).map(({ id, label, icon: Icon }) => {
        const active = activeView === id ||
          (id === "accounts" && activeView === "transactions");
        return (
          <motion.button
            key={id}
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onNavigate(id)}
            className={`wallet-nav-tab ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {active && (
              <motion.span
                layoutId="activeTabIndicator"
                className="wallet-nav-indicator"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <Icon size={20} strokeWidth={active ? 2.35 : 1.8} />
            <span>{label}</span>
          </motion.button>
        );
      })}

      <motion.button
        type="button"
        className="wallet-bottom-add"
        onClick={onAddTransaction}
        aria-label="Add transaction"
        whileTap={{ scale: 0.9, rotate: 90 }}
        whileHover={{ scale: 1.04 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
      >
        <Plus size={25} strokeWidth={2.4} />
      </motion.button>

      {tabs.slice(2).map(({ id, label, icon: Icon }) => {
        const active = activeView === id;
        return (
          <motion.button
            key={id}
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onNavigate(id)}
            className={`wallet-nav-tab ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {active && (
              <motion.span
                layoutId="activeTabIndicator"
                className="wallet-nav-indicator"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <Icon size={20} strokeWidth={active ? 2.35 : 1.8} />
            <span>{label}</span>
          </motion.button>
        );
      })}
    </nav>
  );
}
