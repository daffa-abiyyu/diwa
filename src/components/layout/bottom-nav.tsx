"use client";

import { motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import type { WalletView } from "@/stores/wallet-ui-store";
import { useTranslation } from "@/components/providers/language-provider";
import { getNavigationTarget, navItems, type WalletNavigationItem } from "./navigation";

type BottomNavProps = {
  activeView: WalletView;
  onNavigate: (view: WalletView) => void;
  onAddTransaction: () => void;
};

/** Floating, safe-area-aware mobile navigation with a centred add-transaction action. */
export function BottomNav({ activeView, onNavigate, onAddTransaction }: BottomNavProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const active = getNavigationTarget(activeView);
  const spring = reduceMotion
    ? { duration: 0 }
    : ({ type: "spring", stiffness: 460, damping: 34 } as const);

  function renderTab({ id, labelKey, icon: Icon }: WalletNavigationItem) {
    const isActive = active === id;

    return (
      <motion.button
        key={id}
        type="button"
        onClick={() => onNavigate(id)}
        aria-current={isActive ? "page" : undefined}
        className="floating-nav-item"
        data-active={isActive || undefined}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={spring}
      >
        {isActive && (
          <motion.span
            layoutId="floating-nav-indicator"
            className="floating-nav-indicator"
            transition={spring}
            aria-hidden="true"
          />
        )}
        <motion.span
          className="floating-nav-icon"
          animate={reduceMotion ? undefined : { y: isActive ? -1 : 0, scale: isActive ? 1.08 : 1 }}
          transition={spring}
        >
          <Icon size={20} strokeWidth={isActive ? 2.7 : 2.1} aria-hidden="true" />
        </motion.span>
        <span className="floating-nav-label">{t(labelKey)}</span>
      </motion.button>
    );
  }

  return (
    <div className="floating-nav">
      <nav aria-label={t("nav.primary")} className="floating-nav-bar">
        {navItems.slice(0, 2).map(renderTab)}

        <div className="floating-nav-add-slot">
          <motion.button
            type="button"
            onClick={onAddTransaction}
            aria-label={t("nav.addTransaction")}
            className="floating-nav-add"
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.9, rotate: 90 }}
            transition={spring}
          >
            <Plus size={24} strokeWidth={3} aria-hidden="true" />
          </motion.button>
        </div>

        {navItems.slice(2).map(renderTab)}
      </nav>
    </div>
  );
}
