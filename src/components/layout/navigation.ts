import {
  ChartNoAxesColumn,
  House,
  Settings,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { WalletView } from "@/stores/wallet-ui-store";
import type { TranslationKey } from "@/lib/i18n/translations";

export type WalletNavigationItem = {
  id: WalletView;
  labelKey: TranslationKey;
  icon: LucideIcon;
};

// Order matters: the mobile BottomNav renders the first two items on the left
// of the centre "Add" button and the rest on the right.
export const navItems: WalletNavigationItem[] = [
  { id: "overview", labelKey: "nav.home", icon: House },
  { id: "accounts", labelKey: "nav.wallet", icon: Wallet },
  { id: "reports", labelKey: "nav.reports", icon: ChartNoAxesColumn },
  { id: "settings", labelKey: "nav.settings", icon: Settings },
];

// Transaction history lives inside the Wallet page, so it highlights the Wallet tab.
export function getNavigationTarget(view: WalletView): WalletView {
  return view === "transactions" ? "accounts" : view;
}
