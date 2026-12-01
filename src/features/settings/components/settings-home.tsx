"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownToLine, ArrowLeft, Bell, CalendarClock, ChevronRight, CloudUpload,
  Database, EyeOff, Fingerprint, Globe, KeyRound, LockKeyhole,
  LogOut, Palette, ShieldCheck, SlidersHorizontal, Smartphone, Trash2, Wallet,
} from "lucide-react";
import { registerLocalBiometric, type DeviceLockSettings, getNotificationSnapshot, subscribeToNotifications, updateNotificationPreferences, type NotificationPreferences } from "@/lib/security/device-lock";
import type { WalletData } from "@/lib/types/wallet";
import type { LocalConflict } from "@/lib/db/diwa-db";

type Theme = "light" | "dark" | "system";
type SettingsPage = "home" | "security" | "app-lock" | "notifications" | "data";

type WalletSettingsProps = {
  userId: string;
  userEmail: string;
  wallet: WalletData;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  online: boolean | null;
  conflicts: LocalConflict[];
  onResolveConflict: (id: string, choice: "local" | "cloud") => Promise<void>;
  security: DeviceLockSettings;
  onSecurityChange: (patch: Partial<DeviceLockSettings>) => void;
  onPinConfigured: (pin: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onClearLocalData: () => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onToast: (message: string) => void;
};

export function WalletSettings(props: WalletSettingsProps) {
  const { userId, userEmail, wallet, theme, setTheme, online, conflicts, onResolveConflict, security, onSecurityChange, onPinConfigured, onSignOut, onClearLocalData, onDeleteAccount, onToast } = props;
  const [page, setPage] = useState<SettingsPage>("home");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPinForm, setShowPinForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"clear" | "delete" | null>(null);
  const [deleteText, setDeleteText] = useState("");
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const subscribe = useMemo(() => (listener: () => void) => subscribeToNotifications(userId, listener), [userId]);
  const getSnapshot = useMemo(() => () => getNotificationSnapshot(userId), [userId]);
  const notificationSnapshot = useSyncExternalStore(subscribe, getSnapshot, () => JSON.stringify({ enabled: false, transactionReminder: true, recurringTransactions: true, weeklyReview: true, syncStatus: true, backupReminder: true, financialInsights: true }));
  const notifications = JSON.parse(notificationSnapshot) as NotificationPreferences;

  async function enableNotifications() {
    if (!("Notification" in window)) {
      onToast("This browser does not support notifications.");
      return;
    }
    const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (permission !== "granted") {
      onToast("Allow notifications in your browser settings, then try again.");
      return;
    }
    updateNotificationPreferences(userId, { enabled: true });
    onToast("Notifications are enabled on this device.");
  }

  async function sendTestNotification() {
    if (Notification.permission !== "granted") return onToast("Enable browser notifications first.");
    try {
      const registration = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
      if (registration?.active) {
        await registration.showNotification("diwa notifications are working", { body: "This device can show notifications while Diwa is available." });
      } else {
        new Notification("diwa notifications are working", { body: "This device can show notifications while Diwa is open." });
      }
    } catch { onToast("Could not show a notification on this device."); }
  }

  function downloadWalletData(filename: string) {
    const data = {
      format: "diwa-wallet-backup-v1",
      exportedAt: new Date().toISOString(),
      owner: userEmail,
      accounts: wallet.accounts,
      transactions: wallet.transactions,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast("Wallet data downloaded to this device.");
  }

  async function submitPin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[0-9]{6}$/.test(pin)) return onToast("Enter a 6-digit PIN.");
    if (pin !== confirmPin) return onToast("The PINs do not match.");
    setBusy(true);
    try {
      await onPinConfigured(pin);
      setPin("");
      setConfirmPin("");
      setShowPinForm(false);
      onToast("PIN set. App Lock is ready.");
      setPage("app-lock");
    } catch (error) { onToast(error instanceof Error ? error.message : "Could not set the PIN."); }
    finally { setBusy(false); }
  }

  async function setupBiometrics() {
    if (!security.pinHash) return onToast("Set a PIN first. It is the required fallback.");
    setBusy(true);
    try {
      const credentialId = await registerLocalBiometric(userId);
      onSecurityChange({ biometricCredentialId: credentialId, failedBiometricAttempts: 0 });
      onToast("Biometric unlock is enabled on this device.");
    } catch (error) { onToast(error instanceof Error ? error.message : "Biometric setup was canceled."); }
    finally { setBusy(false); }
  }

  async function confirmDestructiveAction() {
    setBusy(true);
    try {
      if (confirmAction === "clear") await onClearLocalData();
      if (confirmAction === "delete") await onDeleteAccount();
      setConfirmAction(null);
    } catch (error) { onToast(error instanceof Error ? error.message : "The request could not be completed."); }
    finally { setBusy(false); }
  }

  const back = () => { setPage(page === "app-lock" ? "security" : "home"); setPin(""); setConfirmPin(""); };
  const title = page === "security" ? "Security & Privacy" : page === "app-lock" ? "App Lock" : page === "notifications" ? "Notifications" : page === "data" ? "Data Control" : "Settings";

  return (
    <section className="wallet-settings-page">
      {page === "home" ? <div className="settings-heading"><p className="settings-eyebrow">diwa · DIGITAL WALLET</p><h2>Settings</h2><p>Make Diwa work the way you do.</p></div> : <div className="settings-subheader"><button type="button" className="icon-button" aria-label="Back to settings" onClick={back}><ArrowLeft size={19} /></button><div><p className="settings-eyebrow">SETTINGS</p><h2>{title}</h2></div></div>}

      {page === "home" && <div className="settings-groups">
        <h3>Account</h3>
        <SettingsRow icon={Smartphone} title="Account & sessions" detail={userEmail || "Signed-in account"} onClick={() => void onSignOut().catch(() => onToast("Could not sign out."))} trailing={<LogOut size={17} />} />
        <h3>App preferences</h3>
        <div className="settings-panel"><div className="settings-row-static"><span className="settings-icon"><Palette size={19} /></span><span className="settings-row-copy"><strong>Appearance</strong><small>Choose the theme for this device.</small></span></div><div className="theme-segment" role="group" aria-label="App theme">{(["light", "dark", "system"] as const).map((value) => <button key={value} type="button" aria-pressed={theme === value} className={theme === value ? "active" : ""} onClick={() => setTheme(value)}>{value === "system" ? "System" : value === "light" ? "Light" : "Dark"}</button>)}</div></div>
        <SettingsRow icon={EyeOff} title="Security & Privacy" detail="App Lock, privacy and sessions" onClick={() => setPage("security")} />
        <SettingsRow icon={Bell} title="Notifications" detail="Reminders and device alerts" onClick={() => setPage("notifications")} />
        <h3>Data & others</h3>
        <SettingsRow icon={Database} title="Data Control" detail="Export, backup or clear this device" onClick={() => setPage("data")} />
        <SettingsRow icon={Globe} title="Privacy Policy" detail="How Diwa handles wallet data" onClick={() => setPrivacyOpen(true)} trailing={<ChevronRight size={17} />} />
        <div className="settings-status"><span className={`status-dot ${online ? "online" : "offline"}`} />{online === null ? "Checking connection…" : online ? "Connected" : "Offline mode"}{conflicts.length > 0 && <strong>{conflicts.length} sync conflicts</strong>}</div>
        {conflicts.length > 0 && <div className="settings-conflicts"><h3>Sync conflicts</h3>{conflicts.map((conflict) => <div className="settings-conflict-row" key={conflict.id}><p>{conflict.entity} · {conflict.entityId}</p><div><button type="button" onClick={() => void onResolveConflict(conflict.id, "cloud")}>Use cloud</button><button type="button" onClick={() => void onResolveConflict(conflict.id, "local")}>Keep local</button></div></div>)}</div>}
      </div>}

      {page === "security" && <div className="settings-groups">
        <div className="security-status-card"><span className="security-status-icon"><ShieldCheck size={24} /></span><span><strong>Account security</strong><small>Firebase protects your signed-in account and cloud data.</small></span><ChevronRight size={18} /></div>
        <h3>App security</h3>
        <SettingsRow icon={Fingerprint} title="App Lock" detail={security.enabled ? "PIN and device authentication enabled" : "Lock Diwa when you leave it"} onClick={() => setPage("app-lock")} trailing={<ChevronRight size={17} />} />
        <label className="settings-control-row"><span className="settings-icon"><CalendarClock size={19} /></span><span className="settings-row-copy"><strong>Auto Lock</strong><small>Lock when Diwa is inactive.</small></span><select aria-label="Auto lock time" value={security.autoLockMinutes} onChange={(event) => onSecurityChange({ autoLockMinutes: Number(event.target.value) })}><option value={1}>1 minute</option><option value={5}>5 minutes</option><option value={15}>15 minutes</option><option value={30}>30 minutes</option></select></label>
        <SettingsToggle icon={EyeOff} title="Hide sensitive content" detail="Blur balances and transaction amounts." checked={security.hideSensitive} onChange={(checked) => onSecurityChange({ hideSensitive: checked })} />
        <h3>Account & device</h3>
        <SettingsRow icon={Smartphone} title="Login & Sessions" detail={userEmail} onClick={() => void onSignOut().catch(() => onToast("Could not sign out."))} trailing={<LogOut size={17} />} />
        <SettingsRow icon={ShieldCheck} title="Privacy Policy" detail="Review how Diwa stores and syncs your data." onClick={() => setPrivacyOpen(true)} trailing={<ChevronRight size={17} />} />
      </div>}

      {page === "app-lock" && <div className="settings-groups app-lock-page">
        <div className="app-lock-hero"><span><LockKeyhole size={36} /></span><h3>Protect this device</h3><p>App Lock is a privacy gate for this device. Your Firebase sign-in still protects your account.</p></div>
        <SettingsToggle icon={LockKeyhole} title="Enable App Lock" detail="Require biometrics first, then your PIN after 3 failed attempts." checked={security.enabled} onChange={(checked) => { if (!security.pinHash) { onToast("Set your 6-digit PIN first."); return; } onSecurityChange({ enabled: checked, failedBiometricAttempts: 0 }); }} />
        <div className="settings-section-title">Unlock methods</div>
        <SettingsRow icon={KeyRound} title="PIN" detail={security.pinHash ? "6-digit fallback PIN is set" : "Set a PIN before enabling App Lock"} onClick={() => { setShowPinForm(true); setPin(""); setConfirmPin(""); }} trailing={<span className="settings-link">Set up</span>} />
        <SettingsToggle icon={Fingerprint} title="Biometrics" detail={security.biometricCredentialId ? "Enabled on this device" : "Use Face ID, Touch ID or device biometrics"} checked={Boolean(security.biometricCredentialId)} onChange={(checked) => { if (checked) void setupBiometrics(); else onSecurityChange({ biometricCredentialId: null, failedBiometricAttempts: 0 }); }} />
        {(pin || confirmPin || showPinForm || !security.pinHash) && <form className="pin-setup-card" onSubmit={(event) => void submitPin(event)}><h3>{security.pinHash ? "Change your PIN" : "Create a 6-digit PIN"}</h3><p>Keep this PIN private. It is stored as a salted device-only hash.</p><label>New PIN<input inputMode="numeric" autoComplete="new-password" type="password" pattern="[0-9]{6}" maxLength={6} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))} required /></label><label>Confirm PIN<input inputMode="numeric" autoComplete="new-password" type="password" pattern="[0-9]{6}" maxLength={6} value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, ""))} required /></label><button type="submit" className="primary-button justify-center" disabled={busy}>{busy ? "Saving…" : "Save PIN"}</button></form>}
        <p className="settings-security-note">Biometric credentials are registered by this browser for this device only. If you clear browser data or switch devices, set up App Lock again.</p>
      </div>}

      {page === "notifications" && <div className="settings-groups">
        <SettingsToggle icon={Bell} title="Diwa notifications" detail={notifications.enabled ? "Browser permission is enabled" : "Allow notifications on this device"} checked={notifications.enabled} onChange={(checked) => { if (checked) void enableNotifications(); else updateNotificationPreferences(userId, { enabled: false }); }} />
        {notifications.enabled && <button type="button" className="secondary-button justify-center" onClick={() => void sendTestNotification()}>Send test notification</button>}
        <h3>Reminders</h3>
        <SettingsToggle icon={CalendarClock} title="Transaction reminder" detail="Daily reminder while Diwa is open" checked={notifications.transactionReminder} onChange={(checked) => updateNotificationPreferences(userId, { transactionReminder: checked })} />
        <SettingsToggle icon={CalendarClock} title="Recurring transactions" detail="Remind me before a recurring payment" checked={notifications.recurringTransactions} onChange={(checked) => updateNotificationPreferences(userId, { recurringTransactions: checked })} />
        <SettingsToggle icon={SlidersHorizontal} title="Weekly finance review" detail="A weekly prompt to review your spending" checked={notifications.weeklyReview} onChange={(checked) => updateNotificationPreferences(userId, { weeklyReview: checked })} />
        <h3>System</h3>
        <SettingsToggle icon={CloudUpload} title="Sync status" detail="Show a notice when sync needs attention" checked={notifications.syncStatus} onChange={(checked) => updateNotificationPreferences(userId, { syncStatus: checked })} />
        <SettingsToggle icon={Database} title="Backup reminder" detail="Remind me to download a wallet backup" checked={notifications.backupReminder} onChange={(checked) => updateNotificationPreferences(userId, { backupReminder: checked })} />
        <SettingsToggle icon={Wallet} title="Financial insights" detail="Show spending insights in Diwa" checked={notifications.financialInsights} onChange={(checked) => updateNotificationPreferences(userId, { financialInsights: checked })} />
        <p className="settings-security-note">These preferences are saved on this device. Scheduled reminders and background push delivery are not configured yet; the test notification checks browser permission only.</p>
      </div>}

      {page === "data" && <div className="settings-groups">
        <SettingsRow icon={ArrowDownToLine} title="Export my data" detail="Download accounts and transactions as JSON." onClick={() => downloadWalletData(`diwa-export-${new Date().toISOString().slice(0, 10)}.json`)} trailing={<ChevronRight size={17} />} />
        <SettingsRow icon={CloudUpload} title="Backup data" detail="Save a portable copy of this wallet on this device." onClick={() => downloadWalletData(`diwa-backup-${new Date().toISOString().slice(0, 10)}.json`)} trailing={<ChevronRight size={17} />} />
        <SettingsRow icon={Trash2} title="Clear local data" detail="Remove this device's cache. Cloud data remains." onClick={() => setConfirmAction("clear")} trailing={<ChevronRight size={17} />} danger />
        <SettingsRow icon={Trash2} title="Delete account" detail="Permanently delete your account and cloud data." onClick={() => setConfirmAction("delete")} trailing={<ChevronRight size={17} />} danger />
        <p className="settings-security-note">Before permanent deletion, export anything you want to keep. Account removal requires a recent sign-in and deletes cloud records and receipt files.</p>
      </div>}

      {confirmAction && <div className="settings-confirm-backdrop"><section role="alertdialog" aria-modal="true" aria-labelledby="settings-confirm-title" className="settings-confirm-card"><h3 id="settings-confirm-title">{confirmAction === "clear" ? "Clear data from this device?" : "Permanently delete this account?"}</h3><p>{confirmAction === "clear" ? "Your data will be downloaded from Firebase again the next time you sign in. Pending sync changes must be resolved first." : "This permanently removes your Firebase account, cloud wallet records, and receipt files. This cannot be undone."}</p>{confirmAction === "delete" && <label>Type DELETE to confirm<input value={deleteText} onChange={(event) => setDeleteText(event.target.value)} autoComplete="off" /></label>}<div className="flex gap-2"><button className="secondary-button flex-1 justify-center" onClick={() => { setConfirmAction(null); setDeleteText(""); }}>Cancel</button><button className="danger-button flex-1 justify-center" disabled={busy || (confirmAction === "delete" && deleteText !== "DELETE")} onClick={() => void confirmDestructiveAction()}>{busy ? "Working…" : confirmAction === "clear" ? "Clear device data" : "Delete account"}</button></div></section></div>}
      {privacyOpen && <div className="settings-confirm-backdrop"><section role="dialog" aria-modal="true" aria-labelledby="privacy-title" className="settings-confirm-card"><h3 id="privacy-title">Your privacy in Diwa</h3><p>Wallet records are stored locally on this device and may sync to your private Firebase account. App Lock only hides the app screen; it does not encrypt browser storage. Export files are saved to your device and are not uploaded by Diwa.</p><button className="primary-button mt-4 w-full justify-center" onClick={() => setPrivacyOpen(false)}>Done</button></section></div>}
    </section>
  );
}

function SettingsRow({ icon: Icon, title, detail, onClick, trailing = <ChevronRight size={17} />, danger = false }: { icon: typeof Wallet; title: string; detail: string; onClick: () => void; trailing?: ReactNode; danger?: boolean }) {
  return <button type="button" className={`settings-row ${danger ? "danger" : ""}`} onClick={onClick}><span className="settings-icon"><Icon size={19} /></span><span className="settings-row-copy"><strong>{title}</strong><small>{detail}</small></span><span className="settings-row-trailing">{trailing}</span></button>;
}

function SettingsToggle({ icon: Icon, title, detail, checked, onChange }: { icon: typeof Wallet; title: string; detail: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <div className="settings-row"><span className="settings-icon"><Icon size={19} /></span><span className="settings-row-copy"><strong>{title}</strong><small>{detail}</small></span><button type="button" role="switch" aria-checked={checked} aria-label={title} className={`settings-switch ${checked ? "on" : ""}`} onClick={() => onChange(!checked)}><span /></button></div>;
}
