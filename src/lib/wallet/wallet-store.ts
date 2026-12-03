import type { WalletData } from "@/lib/types/wallet";
import { persistWalletChanges } from "@/lib/db/diwa-db";
import { syncWallet } from "@/lib/sync/wallet-sync";

// Local-first wallet snapshot store (moved verbatim from app-shell.tsx).
// Module-level on purpose: every mounted view reads the same per-user snapshot.
const WALLET_STORAGE_KEY = "diwa-wallet-v1";

export const SERVER_WALLET_SNAPSHOT = JSON.stringify({
  accounts: [],
  transactions: [],
});
const walletSnapshots = new Map<string, string>();
const initializedWalletUsers = new Set<string>();
const walletStoreListeners = new Map<string, Set<() => void>>();

export function walletStorageKey(userId: string) {
  return `${WALLET_STORAGE_KEY}:${userId}`;
}

export function getWalletSnapshot(userId: string) {
  if (typeof window === "undefined") return SERVER_WALLET_SNAPSHOT;
  if (!initializedWalletUsers.has(userId)) {
    try {
      const stored = localStorage.getItem(walletStorageKey(userId));
      if (stored) {
        JSON.parse(stored);
        walletSnapshots.set(userId, stored);
      } else {
        walletSnapshots.set(userId, SERVER_WALLET_SNAPSHOT);
      }
    } catch {
      walletSnapshots.set(userId, SERVER_WALLET_SNAPSHOT);
    }
    initializedWalletUsers.add(userId);
  }
  return walletSnapshots.get(userId) || SERVER_WALLET_SNAPSHOT;
}

export function subscribeToWalletStore(userId: string, listener: () => void) {
  const listeners = walletStoreListeners.get(userId) || new Set<() => void>();
  listeners.add(listener);
  walletStoreListeners.set(userId, listeners);
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== walletStorageKey(userId)) return;
    try {
      walletSnapshots.set(
        userId,
        event.newValue
          ? JSON.stringify(JSON.parse(event.newValue))
          : SERVER_WALLET_SNAPSHOT,
      );
    } catch {
      walletSnapshots.set(userId, SERVER_WALLET_SNAPSHOT);
    }
    initializedWalletUsers.add(userId);
    walletStoreListeners.get(userId)?.forEach((notify) => notify());
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) walletStoreListeners.delete(userId);
    window.removeEventListener("storage", handleStorage);
  };
}

export function updateWalletStore(
  userId: string,
  updater: (current: WalletData) => WalletData,
) {
  const current = JSON.parse(getWalletSnapshot(userId)) as WalletData;
  const next = updater(current);
  const snapshot = JSON.stringify(next);
  walletSnapshots.set(userId, snapshot);
  initializedWalletUsers.add(userId);
  try {
    localStorage.setItem(walletStorageKey(userId), snapshot);
  } catch {
    /* Keep this session usable when storage is unavailable. */
  }
  walletStoreListeners.get(userId)?.forEach((listener) => listener());
  void persistWalletChanges(userId, current, next)
    .then(async () => {
      if (!navigator.onLine) return;
      const result = await syncWallet(userId);
      replaceWalletSnapshot(userId, result.wallet);
    })
    .catch(() => {
      /* Keep the local wallet available while offline or while cloud setup is incomplete. */
    });
}

export function replaceWalletSnapshot(userId: string, wallet: WalletData) {
  const snapshot = JSON.stringify(wallet);
  walletSnapshots.set(userId, snapshot);
  initializedWalletUsers.add(userId);
  try {
    localStorage.setItem(walletStorageKey(userId), snapshot);
  } catch {
    /* Keep the current session usable. */
  }
  walletStoreListeners.get(userId)?.forEach((listener) => listener());
}
