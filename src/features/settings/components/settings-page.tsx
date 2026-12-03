"use client";

import { useTheme } from "@/components/providers/theme-provider";
import { clearLocalWalletCache, type LocalConflict } from "@/lib/db/diwa-db";
import {
  updateDeviceLockSettings,
  type DeviceLockSettings,
} from "@/lib/security/device-lock";
import { getWalletConflicts, readLocalWallet, resolveWalletConflict } from "@/lib/sync/wallet-sync";
import type { WalletData } from "@/lib/types/wallet";
import { replaceWalletSnapshot, walletStorageKey } from "@/lib/wallet/wallet-store";
import { useTranslation } from "@/components/providers/language-provider";
import { WalletSettings } from "./settings-home";


type SettingsPageProps = {
  userId: string;
  userEmail: string;
  wallet: WalletData;
  online: boolean | null;
  conflicts: LocalConflict[];
  onConflictsChange: (conflicts: LocalConflict[]) => void;
  security: DeviceLockSettings;
  onPinConfigured: (pin: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onToast: (message: string) => void;
};

/** Settings view: owns the settings-specific handlers that used to be inline in app-shell. */
export function SettingsPage({
  userId,
  userEmail,
  wallet,
  online,
  conflicts,
  onConflictsChange,
  security,
  onPinConfigured,
  onSignOut,
  onToast,
}: SettingsPageProps) {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();
  return (
    <WalletSettings
      userId={userId}
      userEmail={userEmail}
      wallet={wallet}
      theme={theme}
      setTheme={setTheme}
      online={online}
      conflicts={conflicts}
      onResolveConflict={(id, choice) =>
        resolveWalletConflict(userId, id, choice)
          .then(async () => {
            replaceWalletSnapshot(userId, await readLocalWallet(userId));
            onConflictsChange(await getWalletConflicts(userId));
          })
          .catch(() => onToast(t("toast.conflictFailed")))
      }
      security={security}
      onSecurityChange={(patch) => updateDeviceLockSettings(userId, patch)}
      onPinConfigured={onPinConfigured}
      onSignOut={onSignOut}
      onClearLocalData={async () => {
        if (!navigator.onLine)
          throw new Error("Connect to the internet before clearing local wallet data.");
        await clearLocalWalletCache(userId);
        localStorage.removeItem(walletStorageKey(userId));
        replaceWalletSnapshot(userId, { accounts: [], transactions: [] });
        await onSignOut();
      }}
      onDeleteAccount={async () => {
        throw new Error(
          "Permanent account deletion needs the server-side deletion function to be deployed first.",
        );
      }}
      onToast={onToast}
    />
  );
}
