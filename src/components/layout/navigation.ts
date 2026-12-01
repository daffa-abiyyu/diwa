import {
  ArrowLeftRight,
  ChartNoAxesColumn,
  LayoutDashboard,
  Settings2,
  type LucideIcon,
} from "lucide-react";
import type { WalletView } from "@/stores/wallet-ui-store";

export type WalletNavigationItem = {
  id: WalletView;
  label: string;
  icon: LucideIcon;
};

export const navItems: WalletNavigationItem[] = [
  { id: "overview", label: "Home", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "reports", label: "Reports", icon: ChartNoAxesColumn },
  { id: "settings", label: "Settings", icon: Settings2 },
];
