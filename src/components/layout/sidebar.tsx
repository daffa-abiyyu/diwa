"use client";

import { CircleHelp, Wallet } from "lucide-react";
import type { WalletView } from "@/stores/wallet-ui-store";
import { navItems } from "./navigation";

type SidebarProps = {
  activeView: WalletView;
  onNavigate: (view: WalletView) => void;
  onHelp: () => void;
};

export function Sidebar({ activeView, onNavigate, onHelp }: SidebarProps) {
  return (
    <aside className="wallet-sidebar hidden md:flex">
      <div className="flex items-center gap-3 px-3 py-4">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[3px_3px_0_var(--card-outline)]">
          <Wallet size={21} />
        </div>
        <div>
          <p className="font-bold tracking-tight">diwa</p>
          <p className="text-xs text-muted-foreground">Digital Wallet</p>
        </div>
      </div>

      <p className="px-3 pb-2 pt-8 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
        Menu utama
      </p>

      <nav className="space-y-1">
        {navItems.slice(0, 2).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`wallet-nav-item ${activeView === id ? "active" : ""}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}

        <button
          onClick={() => onNavigate("accounts")}
          className={`wallet-nav-item ${activeView === "accounts" ? "active" : ""}`}
        >
          <Wallet size={18} />
          <span>Accounts</span>
        </button>

        {navItems.slice(2).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`wallet-nav-item ${activeView === id ? "active" : ""}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto rounded-2xl border-2 border-card-outline bg-card p-4 shadow-[3px_3px_0_var(--card-outline)]">
        <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <CircleHelp size={18} />
        </div>
        <p className="text-sm font-bold">Butuh bantuan?</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Pusat bantuan diwa siap membantu.
        </p>
        <button
          onClick={onHelp}
          className="mt-3 text-xs font-bold text-primary hover:underline"
        >
          Kunjungi pusat bantuan →
        </button>
      </div>
    </aside>
  );
}
