import { create } from "zustand";

export type WalletView =
  | "overview"
  | "transactions"
  | "reports"
  | "accounts"
  | "settings"
  | "notifications";

type WalletUiState = {
  view: WalletView;
  menuOpen: boolean;
  toast: string;
  setView: (view: WalletView) => void;
  setMenuOpen: (open: boolean) => void;
  setToast: (message: string) => void;
  reset: (view?: WalletView) => void;
};

export const useWalletUiStore = create<WalletUiState>((set) => ({
  view: "overview",
  menuOpen: false,
  toast: "",
  setView: (view) => set({ view }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setToast: (toast) => set({ toast }),
  reset: (view = "overview") => set({ view, menuOpen: false, toast: "" }),
}));
