"use client";

import { Plus } from "lucide-react";
import type { WalletView } from "@/stores/wallet-ui-store";
import { navItems } from "./navigation";

type MobileNavigationProps = {
  activeView: WalletView;
  onNavigate: (view: WalletView) => void;
  onAddTransaction: () => void;
};

export function MobileNavigation({
  activeView,
  onNavigate,
  onAddTransaction,
}: MobileNavigationProps) {
  return (
    <nav className="wallet-bottom-nav md:hidden">
      {navItems.slice(0, 2).map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onNavigate(id)}
          className={activeView === id ? "active" : ""}
        >
          <Icon size={19} />
          <span>{label}</span>
        </button>
      ))}

      <button
        className="wallet-bottom-add"
        onClick={onAddTransaction}
        aria-label="Add transaction"
      >
        <Plus size={20} />
      </button>

      {navItems.slice(2).map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onNavigate(id)}
          className={activeView === id ? "active" : ""}
        >
          <Icon size={19} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
