"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type SetStateAction,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Check } from "lucide-react";
import { useWalletUiStore, type WalletView } from "@/stores/wallet-ui-store";
import type {
  AccountFormValues,
  TransactionFormValues,
} from "@/lib/validation/transaction";
import { useAuth } from "@/components/providers/auth-provider";
import { AuthScreen } from "@/features/auth/components/login-form";
import { WalletLoader } from "@/components/shared/app-loading";
import { SplashScreen } from "@/components/shared/splash-screen";
import { MobileHeader } from "./mobile-header";
import { BottomNav } from "./bottom-nav";
import { PageContainer } from "./page-container";
import { Sidebar } from "./sidebar";
import type { TranslationKey } from "@/lib/i18n/translations";
import { LocalizedError, errorText } from "@/lib/i18n/errors";
import { useTranslation } from "@/components/providers/language-provider";
import type {
  Account,
  Transaction,
  TransactionItem,
  TransactionType,
  WalletData,
} from "@/lib/types/wallet";
import {
  persistWalletChanges,
  queueReceipt,
  type LocalConflict,
} from "@/lib/db/diwa-db";
import {
  getWalletConflicts,
  readLocalWallet,
  syncWallet,
} from "@/lib/sync/wallet-sync";
import {
  DEFAULT_DEVICE_LOCK_SETTINGS,
  getDeviceLockSnapshot,
  hashDevicePin,
  subscribeToDeviceLock,
  updateDeviceLockSettings,
  verifyDevicePin,
  verifyLocalBiometric,
  type DeviceLockSettings,
} from "@/lib/security/device-lock";
import {
  SERVER_WALLET_SNAPSHOT,
  getWalletSnapshot,
  replaceWalletSnapshot,
  subscribeToWalletStore,
  updateWalletStore,
} from "@/lib/wallet/wallet-store";
import { DashboardPage } from "@/features/dashboard/components/dashboard-page";
import { useDashboardMetrics } from "@/features/dashboard/hooks/use-dashboard";
import { NotificationsPage } from "@/features/notifications/components/notifications-page";
import { pushNotification } from "@/features/notifications/services/notification.service";
import { ReportsPage } from "@/features/reports/components/reports-page";
import { DEFAULT_REPORT_PERIOD, type ReportPeriod } from "@/features/reports/types";
import { DeviceLockScreen } from "@/features/settings/components/device-lock-screen";
import { SettingsPage } from "@/features/settings/components/settings-page";
import { AccountDetail } from "@/features/accounts/components/account-detail";
import { AccountForm } from "@/features/accounts/components/account-form";
import { TransactionDetail } from "@/features/transactions/components/transaction-detail-sheet";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { useTransactionFilters } from "@/features/transactions/hooks/use-transaction-filters";
import { WalletPage } from "@/features/wallet/components/wallet-page";

export function WalletApp({
  initialView = "overview",
  initialAction,
  initialTransactionId,
  initialAccountId,
}: {
  initialView?: WalletView;
  initialAction?: "transaction" | "account" | "edit-account";
  initialTransactionId?: string;
  initialAccountId?: string;
}) {
  return (
    <WalletAppGate
      initialView={initialView}
      initialAction={initialAction}
      initialTransactionId={initialTransactionId}
      initialAccountId={initialAccountId}
    />
  );
}

function WalletAppGate({
  initialView,
  initialAction,
  initialTransactionId,
  initialAccountId,
}: {
  initialView: WalletView;
  initialAction?: "transaction" | "account" | "edit-account";
  initialTransactionId?: string;
  initialAccountId?: string;
}) {
  const { status, user } = useAuth();
  useEffect(() => {
    if (user) useWalletUiStore.getState().reset(initialView);
  }, [initialView, user]);

  if (status === "loading") return <WalletLoader />;
  if (status === "unconfigured") return <FirebaseSetupNotice />;
  if (!user) return <AuthScreen />;
  return (
    <AuthenticatedWalletApp
      key={user.uid}
      userId={user.uid}
      initialAction={initialAction}
      initialTransactionId={initialTransactionId}
      initialAccountId={initialAccountId}
    />
  );
}

function FirebaseSetupNotice() {
  const { t } = useTranslation();
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10 text-foreground">
      <section className="surface-card w-full max-w-lg p-6 sm:p-8">
        <h1 className="text-xl font-extrabold">{t("setup.title")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t("setup.body1")} <code>.env.local</code> {t("setup.body2")} <code>.env.example</code>{t("setup.body3")}
        </p>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          {t("setup.warn1")} <code>.env.local</code>{t("setup.warn2")}
        </p>
      </section>
    </main>
  );
}

function AuthenticatedWalletApp({
  userId,
  initialAction,
  initialTransactionId,
  initialAccountId,
}: {
  userId: string;
  initialAction?: "transaction" | "account" | "edit-account";
  initialTransactionId?: string;
  initialAccountId?: string;
}) {
  const { user, signOutUser } = useAuth();
  const { t } = useTranslation();
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  }, [t]);
  const view = useWalletUiStore((state) => state.view);
  const setView = useWalletUiStore((state) => state.setView);
  const toast = useWalletUiStore((state) => state.toast);
  const setToast = useWalletUiStore((state) => state.setToast);
  const subscribeWallet = useMemo(
    () => (listener: () => void) => subscribeToWalletStore(userId, listener),
    [userId],
  );
  const getUserWalletSnapshot = useMemo(
    () => () => getWalletSnapshot(userId),
    [userId],
  );
  const walletSnapshot = useSyncExternalStore(
    subscribeWallet,
    getUserWalletSnapshot,
    () => SERVER_WALLET_SNAPSHOT,
  );
  const walletData = useMemo(
    () => JSON.parse(walletSnapshot) as WalletData,
    [walletSnapshot],
  );
  const accounts = walletData.accounts;
  const transactions = walletData.transactions;
  const setAccounts = (next: SetStateAction<Account[]>) =>
    updateWalletStore(userId, (current) => ({
      ...current,
      accounts: typeof next === "function" ? next(current.accounts) : next,
    }));
  const setTransactions = (next: SetStateAction<Transaction[]>) =>
    updateWalletStore(userId, (current) => ({
      ...current,
      transactions:
        typeof next === "function" ? next(current.transactions) : next,
    }));
  const subscribeSecurity = useMemo(
    () => (listener: () => void) => subscribeToDeviceLock(userId, listener),
    [userId],
  );
  const getSecuritySnapshot = useMemo(
    () => () => getDeviceLockSnapshot(userId),
    [userId],
  );
  const securitySnapshot = useSyncExternalStore(
    subscribeSecurity,
    getSecuritySnapshot,
    () => JSON.stringify(DEFAULT_DEVICE_LOCK_SETTINGS),
  );
  const security = JSON.parse(securitySnapshot) as DeviceLockSettings;
  const showBalance = !security.hideSensitive;
  const [sessionUnlocked, setSessionUnlocked] = useState(false);
  const [period, setPeriod] = useState<ReportPeriod>(DEFAULT_REPORT_PERIOD);
  const [transactionPreset, setTransactionPreset] = useState<
    TransactionType | undefined
  >(undefined);
  const [showTransactionForm, setShowTransactionForm] = useState(
    initialAction === "transaction",
  );

  const [showAccountForm, setShowAccountForm] = useState(
    initialAction === "account" || initialAction === "edit-account",
  );

  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [showArchivedAccounts, setShowArchivedAccounts] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const filters = useTransactionFilters(transactions);
  const [conflicts, setConflicts] = useState<LocalConflict[]>([]);
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const [lockError, setLockError] = useState("");
  const [transactionRouteDismissed, setTransactionRouteDismissed] =
    useState(false);
  const [accountRouteDismissed, setAccountRouteDismissed] = useState(false);

  const routeTransaction =
    !transactionRouteDismissed && initialTransactionId
      ? (transactions.find(
          (transaction) => transaction.id === initialTransactionId,
        ) ?? null)
      : null;
  const routeAccount =
    !accountRouteDismissed && initialAccountId
      ? (accounts.find((account) => account.id === initialAccountId) ?? null)
      : null;
  const activeSelectedTransaction = selectedTransaction ?? routeTransaction;
  const activeSelectedAccount =
    selectedAccount ?? (initialAction === "edit-account" ? null : routeAccount);
  const activeEditingAccount =
    editingAccount ?? (initialAction === "edit-account" ? routeAccount : null);

  useEffect(() => {
    if (!security.enabled || !sessionUnlocked) return;
    let timeout = window.setTimeout(
      () => setSessionUnlocked(false),
      security.autoLockMinutes * 60_000,
    );
    const lock = () => setSessionUnlocked(false);
    const resetTimer = () => {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(lock, security.autoLockMinutes * 60_000);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") lock();
    };
    window.addEventListener("pointerdown", resetTimer);
    window.addEventListener("keydown", resetTimer);
    window.addEventListener("touchstart", resetTimer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("pointerdown", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      window.removeEventListener("touchstart", resetTimer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [security.autoLockMinutes, security.enabled, sessionUnlocked]);

  function setShowBalance(visible: boolean) {
    updateDeviceLockSettings(userId, { hideSensitive: !visible });
  }

  async function configureDevicePin(pin: string) {
    const { salt, hash } = await hashDevicePin(pin);
    updateDeviceLockSettings(userId, {
      enabled: true,
      pinSalt: salt,
      pinHash: hash,
      failedBiometricAttempts: 0,
    });
    setSessionUnlocked(true);
  }

  async function unlockWithPin(pin: string) {
    const valid = await verifyDevicePin(pin, security);
    if (!valid) {
      setLockError(t("lock.wrongPin"));
      return false;
    }
    setLockError("");
    updateDeviceLockSettings(userId, { failedBiometricAttempts: 0 });
    setSessionUnlocked(true);
    return true;
  }

  async function unlockWithBiometric() {
    if (!security.biometricCredentialId) return false;
    try {
      const valid = await verifyLocalBiometric(security.biometricCredentialId);
      if (!valid) throw new LocalizedError("errors.bioFailed", "Biometric verification failed.");
      setLockError("");
      updateDeviceLockSettings(userId, { failedBiometricAttempts: 0 });
      setSessionUnlocked(true);
      return true;
    } catch {
      const failures = security.failedBiometricAttempts + 1;
      updateDeviceLockSettings(userId, { failedBiometricAttempts: failures });
      setLockError(
        failures >= 3
          ? t("lock.bioFailed3")
          : t("lock.bioFailedN", { count: failures }),
      );
      return false;
    }
  }
  useEffect(() => {
    let active = true;
    const synchronize = async () => {
      const local = JSON.parse(getWalletSnapshot(userId)) as WalletData;
      const stored = await readLocalWallet(userId);
      if (
        !stored.accounts.length &&
        !stored.transactions.length &&
        (local.accounts.length || local.transactions.length)
      ) {
        await persistWalletChanges(
          userId,
          { accounts: [], transactions: [] },
          local,
        );
      }
      const result = await syncWallet(userId);
      if (!active) return;
      replaceWalletSnapshot(userId, result.wallet);
      setConflicts(await getWalletConflicts(userId));
      if (result.conflicts)
        pushNotification(userId, "syncConflict", { count: result.conflicts });
      if (result.conflicts)
        setToast(
          result.conflicts === 1
            ? tRef.current("toast.syncConflictOne")
            : tRef.current("toast.syncConflictMany", {
                count: result.conflicts,
              }),
        );
    };
    const reportSyncPaused = () => {
      setToast(tRef.current("toast.syncPaused"));
      pushNotification(userId, "syncPaused");
    };
    void synchronize().catch(reportSyncPaused);
    const handleOnline = () => {
      setIsOnline(true);
      pushNotification(userId, "backOnline");
      void synchronize().catch(reportSyncPaused);
    };
    const handleOffline = () => {
      setIsOnline(false);
      pushNotification(userId, "wentOffline");
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      active = false;
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [setToast, userId]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [setToast, toast]);

  const activeAccounts = accounts.filter((account) => !account.archived);
  const archivedAccounts = accounts.filter((account) => account.archived);
  const metrics = useDashboardMetrics(accounts, transactions, period);

  const navigate = (next: WalletView) => {
    setView(next);
  };

  function openTransactionForm(type?: TransactionType) {
    setTransactionPreset(type);
    setShowTransactionForm(true);
  }

  async function saveTransaction(
    values: TransactionFormValues,
    receiptFile?: File,
  ) {
    const {
      type,
      amount,
      account: accountName,
      toAccount = "",
      items: formItems,
    } = values;
    const title =
      values.title?.trim() ||
      (type === "transfer"
        ? t("toast.transferTo", { account: toAccount })
        : t("toast.newTransaction"));
    const category =
      values.category || (type === "transfer" ? "Transfer" : "Lainnya");
    if (type === "transfer" && (!toAccount || accountName === toAccount)) {
      setToast(t("toast.differentAccount"));
      return;
    }
    const source = accounts.find((account) => account.name === accountName);
    const destination = accounts.find((account) => account.name === toAccount);
    if (!source || (type === "transfer" && !destination)) return;
    const availableAfterReversal =
      source.balance +
      (editingTransaction?.account === source.name
        ? editingTransaction.type === "income"
          ? -editingTransaction.amount
          : editingTransaction.amount
        : 0) -
      (editingTransaction?.type === "transfer" &&
      editingTransaction.toAccount === source.name
        ? editingTransaction.amount
        : 0);
    if (
      (type === "expense" || type === "transfer") &&
      availableAfterReversal < amount
    ) {
      setToast(t("toast.insufficient"));
      return;
    }
    const nextAccounts = accounts.map((account) => {
      let balance = account.balance;
      if (editingTransaction) {
        if (editingTransaction.account === account.name)
          balance +=
            editingTransaction.type === "income"
              ? -editingTransaction.amount
              : editingTransaction.amount;
        if (
          editingTransaction.type === "transfer" &&
          editingTransaction.toAccount === account.name
        )
          balance -= editingTransaction.amount;
      }
      if (account.id === source.id)
        balance += type === "income" ? amount : -amount;
      if (type === "transfer" && destination && account.id === destination.id)
        balance += amount;
      return { ...account, balance };
    });
    const items: TransactionItem[] = formItems.filter((item) =>
      item.name.trim(),
    );
    const transaction: Transaction = {
      id: editingTransaction?.id || crypto.randomUUID(),
      title,
      category,
      type,
      amount,
      account: accountName,
      date: values.date,
      note: values.note?.trim() || undefined,
      paymentMethod: values.paymentMethod || undefined,
      items: items.length ? items : undefined,
      receiptName: values.receiptName || undefined,
      receiptPath: receiptFile
        ? `users/${userId}/transactions/${editingTransaction?.id || "new"}/receipt`
        : editingTransaction?.receiptPath,
      createdAt: editingTransaction?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      toAccount: type === "transfer" ? toAccount : undefined,
      syncStatus: "Pending",
    };
    if (receiptFile) {
      transaction.receiptPath = `users/${userId}/transactions/${transaction.id}/receipt`;
      try {
        await queueReceipt(
          userId,
          transaction.id,
          receiptFile,
          transaction.receiptPath,
        );
      } catch (error) {
        setToast(
          errorText(error, t, "toast.receiptFailed"),
        );
        return;
      }
    }
    setAccounts(nextAccounts);
    setTransactions((current) =>
      editingTransaction
        ? current.map((item) =>
            item.id === transaction.id ? transaction : item,
          )
        : [transaction, ...current],
    );
    pushNotification(
      userId,
      editingTransaction ? "transactionUpdated" : "transactionSaved",
      { title, amount },
    );
    setEditingTransaction(null);
    setTransactionPreset(undefined);
    setShowTransactionForm(false);
    setToast(editingTransaction ? t("toast.txUpdated") : t("toast.txSaved"));
  }

  function saveAccount(values: AccountFormValues) {
    const { name, provider, accountType: type, balance, openingDate } = values;
    if (activeEditingAccount) {
      setAccounts((current) =>
        current.map((account) =>
          account.id === activeEditingAccount.id
            ? { ...account, name, provider, type, balance, openingDate }
            : account,
        ),
      );
      if (activeEditingAccount.name !== name) {
        setTransactions((current) =>
          current.map((item) => ({
            ...item,
            account:
              item.account === activeEditingAccount.name ? name : item.account,
            toAccount:
              item.toAccount === activeEditingAccount.name
                ? name
                : item.toAccount,
          })),
        );
      }
      setEditingAccount(null);
    } else {
      setAccounts((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          name,
          provider,
          type,
          balance,
          openingDate,
          color: "from-primary to-primary",
        },
      ]);
    }
    pushNotification(
      userId,
      activeEditingAccount ? "accountUpdated" : "accountAdded",
      { name },
    );
    setShowAccountForm(false);
    setToast(
      activeEditingAccount ? t("toast.accUpdated") : t("toast.accAdded"),
    );
  }

  const mobileTitleKey: TranslationKey =
    view === "accounts" || view === "transactions"
      ? "nav.wallet"
      : view === "reports"
        ? "nav.reports"
        : view === "settings"
          ? "nav.settings"
          : view === "notifications"
            ? "header.notifications"
            : "nav.home";

  return (
    <MotionConfig reducedMotion="user">
      <SplashScreen />
      <div
        className="wallet-shell relative min-h-dvh w-full bg-background text-foreground md:grid md:grid-cols-[260px_minmax(0,1fr)]"
        data-sensitive-hidden={security.hideSensitive}
      >
        {/* Sidebar hanya tampil pada tablet dan desktop. */}
        <div className="hidden min-w-0 md:block">
          <Sidebar
            activeView={view}
            onNavigate={navigate}
            onHelp={() => setToast(t("toast.helpSoon"))}
          />
        </div>

        {/* Konten utama memenuhi layar pada mobile dan mengisi kolom kanan pada layar besar. */}
        <div className="wallet-main min-w-0 w-full pb-28 md:pb-8">
          <PageContainer>
            <MobileHeader
              title={t(mobileTitleKey)}
              userId={userId}
              displayName={user?.displayName}
              email={user?.email}
              onNavigate={navigate}
              onProfile={() => navigate("settings")}
              onHelp={() => setToast(t("toast.helpSoon"))}
              onLogout={signOutUser}
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view === "transactions" ? "accounts" : view}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
              >
                {view === "overview" && (
                  <DashboardPage
                    userId={userId}
                    displayName={user?.displayName}
                    email={user?.email}
                    metrics={metrics}
                    period={period}
                    onPeriodChange={setPeriod}
                    transactions={transactions}
                    showBalance={showBalance}
                    onToggleBalance={setShowBalance}
                    onNavigate={navigate}
                    onAddTransaction={openTransactionForm}
                    onSelectTransaction={setSelectedTransaction}
                  />
                )}

                {view === "reports" && (
                  <ReportsPage
                    metrics={metrics}
                    period={period}
                    onPeriodChange={setPeriod}
                    transactions={transactions}
                    showAmounts={showBalance}
                    onSelectTransaction={setSelectedTransaction}
                  />
                )}

                {view === "notifications" && (
                  <NotificationsPage userId={userId} onNavigate={navigate} />
                )}

                {(view === "accounts" || view === "transactions") && (
                  <WalletPage
                    view={view}
                    onNavigate={navigate}
                    accounts={accounts}
                    activeAccounts={activeAccounts}
                    archivedAccounts={archivedAccounts}
                    totalBalance={metrics.totalBalance}
                    transactions={transactions}
                    filters={filters}
                    showArchivedAccounts={showArchivedAccounts}
                    onToggleArchived={() =>
                      setShowArchivedAccounts(!showArchivedAccounts)
                    }
                    onAddTransaction={() => openTransactionForm()}
                    onAddAccount={() => setShowAccountForm(true)}
                    onSelectAccount={setSelectedAccount}
                    onSelectTransaction={setSelectedTransaction}
                  />
                )}

                {view === "settings" && (
                  <SettingsPage
                    userId={userId}
                    userEmail={user?.email || ""}
                    wallet={walletData}
                    online={isOnline}
                    conflicts={conflicts}
                    onConflictsChange={setConflicts}
                    security={security}
                    onPinConfigured={configureDevicePin}
                    onSignOut={signOutUser}
                    onToast={setToast}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </PageContainer>

          {/* Bottom navigation hanya tampil pada mobile. */}
          <div className="md:hidden">
            <BottomNav
              activeView={view}
              onNavigate={navigate}
              onAddTransaction={() => openTransactionForm()}
            />
          </div>
        </div>

        <AnimatePresence>
          {showTransactionForm && (
            <TransactionForm
              key="transaction-form"
              accounts={activeAccounts}
              initial={editingTransaction}
              presetType={transactionPreset}
              onClose={() => {
                setShowTransactionForm(false);
                setEditingTransaction(null);
                setTransactionPreset(undefined);
              }}
              onSubmit={saveTransaction}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {showAccountForm && (
            <AccountForm
              key={activeEditingAccount?.id ?? "new-account"}
              initial={activeEditingAccount}
              onClose={() => {
                setShowAccountForm(false);
                setEditingAccount(null);
                setAccountRouteDismissed(true);
              }}
              onSubmit={saveAccount}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {activeSelectedAccount && (
            <AccountDetail
              key="account-detail"
              account={activeSelectedAccount}
              transactions={transactions.filter(
                (item) =>
                  item.account === activeSelectedAccount.name ||
                  item.toAccount === activeSelectedAccount.name,
              )}
              onClose={() => {
                setSelectedAccount(null);
                setAccountRouteDismissed(true);
              }}
              onEdit={() => {
                setEditingAccount(activeSelectedAccount);
                setSelectedAccount(null);
                setAccountRouteDismissed(true);
                setShowAccountForm(true);
              }}
              onArchive={() => {
                setAccounts((current) =>
                  current.map((account) =>
                    account.id === activeSelectedAccount.id
                      ? { ...account, archived: !account.archived }
                      : account,
                  ),
                );
                pushNotification(
                  userId,
                  activeSelectedAccount.archived
                    ? "accountRestored"
                    : "accountArchived",
                  { name: activeSelectedAccount.name },
                );
                setSelectedAccount(null);
                setAccountRouteDismissed(true);
                setToast(t("toast.accArchiveChanged"));
              }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {activeSelectedTransaction && (
            <TransactionDetail
              key="transaction-detail"
              transaction={activeSelectedTransaction}
              onClose={() => {
                setSelectedTransaction(null);
                setTransactionRouteDismissed(true);
              }}
              onEdit={() => {
                setEditingTransaction(activeSelectedTransaction);
                setTransactionPreset(undefined);
                setSelectedTransaction(null);
                setTransactionRouteDismissed(true);
                setShowTransactionForm(true);
              }}
              onDelete={() => {
                const removed = activeSelectedTransaction;
                setAccounts((current) =>
                  current.map((account) => ({
                    ...account,
                    balance:
                      account.balance +
                      (removed.account === account.name
                        ? removed.type === "income"
                          ? -removed.amount
                          : removed.type === "expense" ||
                              removed.type === "transfer"
                            ? removed.amount
                            : 0
                        : 0) +
                      (removed.type === "transfer" &&
                      removed.toAccount === account.name
                        ? -removed.amount
                        : 0),
                  })),
                );
                setTransactions((current) =>
                  current.filter((item) => item.id !== removed.id),
                );
                pushNotification(userId, "transactionDeleted", {
                  title: removed.title,
                });
                setSelectedTransaction(null);
                setTransactionRouteDismissed(true);
                setToast(t("toast.txDeleted"));
              }}
            />
          )}
        </AnimatePresence>
        {toast && (
          <div role="status" className="wallet-toast">
            <Check size={16} />
            {toast}
          </div>
        )}
        {security.enabled && !sessionUnlocked && (
          <DeviceLockScreen
            security={security}
            error={lockError}
            onBiometric={() => void unlockWithBiometric()}
            onPin={unlockWithPin}
          />
        )}
      </div>
    </MotionConfig>
  );
}
