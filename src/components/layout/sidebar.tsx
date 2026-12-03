"use client";

import { CircleHelp, Wallet } from "lucide-react";
import type { WalletView } from "@/stores/wallet-ui-store";
import { useTranslation } from "@/components/providers/language-provider";
import { getNavigationTarget, navItems } from "./navigation";

type SidebarProps = {
  activeView: WalletView;
  onNavigate: (view: WalletView) => void;
  onHelp: () => void;
};

export function Sidebar({ activeView, onNavigate, onHelp }: SidebarProps) {
  const { t } = useTranslation();
  const active = getNavigationTarget(activeView);
  return (
    <aside className="wallet-sidebar hidden md:flex">
      <div className="flex items-center gap-3 px-3 py-4">
        <div className="brand-mark">
          <Wallet size={21} />
        </div>
        <div>
          <p className="font-bold tracking-tight">diwa</p>
          <p className="text-xs text-muted-foreground">{t("sidebar.tagline")}</p>
        </div>
      </div>

      <p className="px-3 pb-2 pt-8 text-caption font-bold uppercase tracking-[0.16em] text-muted-foreground">
        {t("sidebar.mainMenu")}
      </p>

      <nav className="space-y-1">
        {navItems.map(({ id, labelKey, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`wallet-nav-item ${active === id ? "active" : ""}`}
          >
            <Icon size={18} />
            <span>{t(labelKey)}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto rounded-2xl border-2 border-outline bg-card p-4 shadow-brutal-sm">
        <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary-ink">
          <CircleHelp size={18} />
        </div>
        <p className="text-sm font-bold">{t("sidebar.helpTitle")}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {t("sidebar.helpBody")}
        </p>
        <button
          onClick={onHelp}
          className="mt-3 text-xs font-bold text-primary-ink hover:underline"
        >
          {t("sidebar.helpLink")}
        </button>
      </div>
    </aside>
  );
}
