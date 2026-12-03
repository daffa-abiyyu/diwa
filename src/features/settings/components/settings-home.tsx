"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownToLine, ArrowLeft, Bell, CalendarClock, ChevronRight, CloudUpload,
  Database, EyeOff, Fingerprint, Globe, KeyRound, LockKeyhole,
  LogOut, Palette, ShieldCheck, SlidersHorizontal, Smartphone, Trash2, Wallet,
} from "lucide-react";
import { registerLocalBiometric, type DeviceLockSettings, getNotificationSnapshot, subscribeToNotifications, updateNotificationPreferences, type NotificationPreferences } from "@/lib/security/device-lock";
import { errorText } from "@/lib/i18n/errors";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { useTranslation } from "@/components/providers/language-provider";
import { AccentPicker } from "@/components/shared/accent-picker";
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
  const { t } = useTranslation();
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
      onToast(t("nt.unsupported"));
      return;
    }
    const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (permission !== "granted") {
      onToast(t("nt.allowInBrowser"));
      return;
    }
    updateNotificationPreferences(userId, { enabled: true });
    onToast(t("nt.enabledToast"));
  }

  async function sendTestNotification() {
    if (Notification.permission !== "granted") return onToast(t("nt.enableFirst"));
    try {
      const registration = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
      if (registration?.active) {
        await registration.showNotification(t("nt.testTitle"), { body: t("nt.testBodyAvail") });
      } else {
        new Notification(t("nt.testTitle"), { body: t("nt.testBodyOpen") });
      }
    } catch { onToast(t("nt.showFailed")); }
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
    onToast(t("dt.downloaded"));
  }

  async function submitPin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[0-9]{6}$/.test(pin)) return onToast(t("lk.errPinFormat"));
    if (pin !== confirmPin) return onToast(t("lk.errPinMatch"));
    setBusy(true);
    try {
      await onPinConfigured(pin);
      setPin("");
      setConfirmPin("");
      setShowPinForm(false);
      onToast(t("lk.pinReady"));
      setPage("app-lock");
    } catch (error) { onToast(errorText(error, t, "lk.errPinSet")); }
    finally { setBusy(false); }
  }

  async function setupBiometrics() {
    if (!security.pinHash) return onToast(t("lk.errPinFirst"));
    setBusy(true);
    try {
      const credentialId = await registerLocalBiometric(userId);
      onSecurityChange({ biometricCredentialId: credentialId, failedBiometricAttempts: 0 });
      onToast(t("lk.bioEnabled"));
    } catch (error) { onToast(errorText(error, t, "lk.bioCanceled")); }
    finally { setBusy(false); }
  }

  async function confirmDestructiveAction() {
    setBusy(true);
    try {
      if (confirmAction === "clear") await onClearLocalData();
      if (confirmAction === "delete") await onDeleteAccount();
      setConfirmAction(null);
    } catch (error) { onToast(errorText(error, t, "dt.failed")); }
    finally { setBusy(false); }
  }

  const back = () => { setPage(page === "app-lock" ? "security" : "home"); setPin(""); setConfirmPin(""); };
  const title = page === "security" ? t("settings.security") : page === "app-lock" ? t("settings.appLock") : page === "notifications" ? t("settings.notifications") : page === "data" ? t("settings.dataControl") : t("settings.title");

  return (
    <section className="wallet-settings-page">
      {page === "home" ? <div className="settings-heading"><p className="settings-eyebrow">{t("settings.eyebrow")}</p><h2>{t("settings.title")}</h2><p>{t("settings.tagline")}</p></div> : <div className="settings-subheader"><button type="button" className="icon-button" aria-label={t("settings.back")} onClick={back}><ArrowLeft size={19} /></button><div><p className="settings-eyebrow">{t("settings.eyebrowSub")}</p><h2>{title}</h2></div></div>}

      {page === "home" && <div className="settings-groups">
        <h3>{t("settings.account")}</h3>
        <SettingsRow icon={Smartphone} title={t("settings.accountSessions")} detail={userEmail || t("settings.signedIn")} onClick={() => void onSignOut().catch(() => onToast(t("ss.signOutFailed")))} trailing={<LogOut size={17} />} />
        <h3>{t("settings.appPrefs")}</h3>
        <div className="settings-panel"><div className="settings-row-static"><span className="settings-icon"><Palette size={19} /></span><span className="settings-row-copy"><strong>{t("settings.appearance")}</strong><small>{t("settings.appearanceDetail")}</small></span></div><div className="theme-segment" role="group" aria-label={t("settings.themeAria")}>{(["light", "dark", "system"] as const).map((value) => <button key={value} type="button" aria-pressed={theme === value} className={theme === value ? "active" : ""} onClick={() => setTheme(value)}>{value === "system" ? t("settings.themeSystem") : value === "light" ? t("settings.themeLight") : t("settings.themeDark")}</button>)}</div><div className="grid gap-3 px-1 pb-1 pt-2"><div className="settings-row-copy"><strong>{t("accent.title")}</strong><small>{t("accent.detail")}</small></div><AccentPicker /></div></div>
        <div className="settings-panel"><div className="settings-row-static"><span className="settings-icon"><Globe size={19} /></span><span className="settings-row-copy"><strong>{t("settings.language")}</strong><small>{t("settings.languageDetail")}</small></span></div><div className="flex justify-start px-1 pb-1"><LanguageSwitcher idPrefix="settings-language-pill" /></div></div>
        <SettingsRow icon={EyeOff} title={t("settings.security")} detail={t("settings.securityDetail")} onClick={() => setPage("security")} />
        <SettingsRow icon={Bell} title={t("settings.notifications")} detail={t("settings.notificationsDetail")} onClick={() => setPage("notifications")} />
        <h3>{t("settings.dataOthers")}</h3>
        <SettingsRow icon={Database} title={t("settings.dataControl")} detail={t("settings.dataControlDetail")} onClick={() => setPage("data")} />
        <SettingsRow icon={Globe} title={t("settings.privacyPolicy")} detail={t("settings.privacyPolicyDetail")} onClick={() => setPrivacyOpen(true)} trailing={<ChevronRight size={17} />} />
        <div className="settings-status"><span className={`status-dot ${online ? "online" : "offline"}`} />{online === null ? t("settings.checking") : online ? t("settings.connected") : t("settings.offline")}{conflicts.length > 0 && <strong>{t("sc.count", { count: conflicts.length })}</strong>}</div>
        {conflicts.length > 0 && <div className="settings-conflicts"><h3>{t("sc.title")}</h3>{conflicts.map((conflict) => <div className="settings-conflict-row" key={conflict.id}><p>{conflict.entity} · {conflict.entityId}</p><div><button type="button" onClick={() => void onResolveConflict(conflict.id, "cloud")}>{t("sc.cloud")}</button><button type="button" onClick={() => void onResolveConflict(conflict.id, "local")}>{t("sc.local")}</button></div></div>)}</div>}
      </div>}

      {page === "security" && <div className="settings-groups">
        <div className="security-status-card"><span className="security-status-icon"><ShieldCheck size={24} /></span><span><strong>{t("ss.accountSecurity")}</strong><small>{t("ss.accountSecurityDesc")}</small></span><ChevronRight size={18} /></div>
        <h3>{t("ss.appSecurity")}</h3>
        <SettingsRow icon={Fingerprint} title={t("settings.appLock")} detail={security.enabled ? t("ss.lockOn") : t("ss.lockOff")} onClick={() => setPage("app-lock")} trailing={<ChevronRight size={17} />} />
        <label className="settings-control-row"><span className="settings-icon"><CalendarClock size={19} /></span><span className="settings-row-copy"><strong>{t("ss.autoLock")}</strong><small>{t("ss.autoLockDesc")}</small></span><select aria-label={t("ss.autoLockAria")} value={security.autoLockMinutes} onChange={(event) => onSecurityChange({ autoLockMinutes: Number(event.target.value) })}><option value={1}>{t("ss.min1")}</option><option value={5}>{t("ss.min5")}</option><option value={15}>{t("ss.min15")}</option><option value={30}>{t("ss.min30")}</option></select></label>
        <SettingsToggle icon={EyeOff} title={t("ss.hideSensitive")} detail={t("ss.hideSensitiveDesc")} checked={security.hideSensitive} onChange={(checked) => onSecurityChange({ hideSensitive: checked })} />
        <h3>{t("ss.accountDevice")}</h3>
        <SettingsRow icon={Smartphone} title={t("ss.loginSessions")} detail={userEmail} onClick={() => void onSignOut().catch(() => onToast(t("ss.signOutFailed")))} trailing={<LogOut size={17} />} />
        <SettingsRow icon={ShieldCheck} title={t("settings.privacyTitle")} detail={t("ss.privacyReview")} onClick={() => setPrivacyOpen(true)} trailing={<ChevronRight size={17} />} />
      </div>}

      {page === "app-lock" && <div className="settings-groups app-lock-page">
        <div className="app-lock-hero"><span><LockKeyhole size={36} /></span><h3>{t("lk.protect")}</h3><p>{t("lk.protectDesc")}</p></div>
        <SettingsToggle icon={LockKeyhole} title={t("lk.enable")} detail={t("lk.enableDesc")} checked={security.enabled} onChange={(checked) => { if (!security.pinHash) { onToast(t("lk.setPinFirst")); return; } onSecurityChange({ enabled: checked, failedBiometricAttempts: 0 }); }} />
        <div className="settings-section-title">{t("lk.methods")}</div>
        <SettingsRow icon={KeyRound} title={t("lk.pin")} detail={security.pinHash ? t("lk.pinSet") : t("lk.pinNotSet")} onClick={() => { setShowPinForm(true); setPin(""); setConfirmPin(""); }} trailing={<span className="settings-link">{t("lk.setUp")}</span>} />
        <SettingsToggle icon={Fingerprint} title={t("lk.biometrics")} detail={security.biometricCredentialId ? t("lk.bioOn") : t("lk.bioOff")} checked={Boolean(security.biometricCredentialId)} onChange={(checked) => { if (checked) void setupBiometrics(); else onSecurityChange({ biometricCredentialId: null, failedBiometricAttempts: 0 }); }} />
        {(pin || confirmPin || showPinForm || !security.pinHash) && <form className="pin-setup-card" onSubmit={(event) => void submitPin(event)}><h3>{security.pinHash ? t("lk.changePin") : t("lk.createPin")}</h3><p>{t("lk.pinPrivate")}</p><label>{t("lk.newPin")}<input inputMode="numeric" autoComplete="new-password" type="password" pattern="[0-9]{6}" maxLength={6} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))} required /></label><label>{t("lk.confirmPin")}<input inputMode="numeric" autoComplete="new-password" type="password" pattern="[0-9]{6}" maxLength={6} value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, ""))} required /></label><button type="submit" className="primary-button justify-center" disabled={busy}>{busy ? t("lk.saving") : t("lk.savePin")}</button></form>}
        <p className="settings-security-note">{t("lk.bioNote")}</p>
      </div>}

      {page === "notifications" && <div className="settings-groups">
        <SettingsToggle icon={Bell} title={t("nt.diwa")} detail={notifications.enabled ? t("nt.permOn") : t("nt.permOff")} checked={notifications.enabled} onChange={(checked) => { if (checked) void enableNotifications(); else updateNotificationPreferences(userId, { enabled: false }); }} />
        {notifications.enabled && <button type="button" className="secondary-button justify-center" onClick={() => void sendTestNotification()}>{t("nt.test")}</button>}
        <h3>{t("nt.reminders")}</h3>
        <SettingsToggle icon={CalendarClock} title={t("nt.txReminder")} detail={t("nt.txReminderDesc")} checked={notifications.transactionReminder} onChange={(checked) => updateNotificationPreferences(userId, { transactionReminder: checked })} />
        <SettingsToggle icon={CalendarClock} title={t("nt.recurring")} detail={t("nt.recurringDesc")} checked={notifications.recurringTransactions} onChange={(checked) => updateNotificationPreferences(userId, { recurringTransactions: checked })} />
        <SettingsToggle icon={SlidersHorizontal} title={t("nt.weekly")} detail={t("nt.weeklyDesc")} checked={notifications.weeklyReview} onChange={(checked) => updateNotificationPreferences(userId, { weeklyReview: checked })} />
        <h3>{t("nt.system")}</h3>
        <SettingsToggle icon={CloudUpload} title={t("nt.sync")} detail={t("nt.syncDesc")} checked={notifications.syncStatus} onChange={(checked) => updateNotificationPreferences(userId, { syncStatus: checked })} />
        <SettingsToggle icon={Database} title={t("nt.backup")} detail={t("nt.backupDesc")} checked={notifications.backupReminder} onChange={(checked) => updateNotificationPreferences(userId, { backupReminder: checked })} />
        <SettingsToggle icon={Wallet} title={t("nt.insights")} detail={t("nt.insightsDesc")} checked={notifications.financialInsights} onChange={(checked) => updateNotificationPreferences(userId, { financialInsights: checked })} />
        <p className="settings-security-note">{t("nt.note")}</p>
      </div>}

      {page === "data" && <div className="settings-groups">
        <SettingsRow icon={ArrowDownToLine} title={t("dt.export")} detail={t("dt.exportDesc")} onClick={() => downloadWalletData(`diwa-export-${new Date().toISOString().slice(0, 10)}.json`)} trailing={<ChevronRight size={17} />} />
        <SettingsRow icon={CloudUpload} title={t("dt.backup")} detail={t("dt.backupDesc")} onClick={() => downloadWalletData(`diwa-backup-${new Date().toISOString().slice(0, 10)}.json`)} trailing={<ChevronRight size={17} />} />
        <SettingsRow icon={Trash2} title={t("dt.clear")} detail={t("dt.clearDesc")} onClick={() => setConfirmAction("clear")} trailing={<ChevronRight size={17} />} danger />
        <SettingsRow icon={Trash2} title={t("dt.delete")} detail={t("dt.deleteDesc")} onClick={() => setConfirmAction("delete")} trailing={<ChevronRight size={17} />} danger />
        <p className="settings-security-note">{t("dt.note")}</p>
      </div>}

      {confirmAction && <div className="settings-confirm-backdrop"><section role="alertdialog" aria-modal="true" aria-labelledby="settings-confirm-title" className="settings-confirm-card"><h3 id="settings-confirm-title">{confirmAction === "clear" ? t("dt.clearTitle") : t("dt.deleteTitle")}</h3><p>{confirmAction === "clear" ? t("dt.clearBody") : t("dt.deleteBody")}</p>{confirmAction === "delete" && <label>{t("dt.typeDelete")}<input value={deleteText} onChange={(event) => setDeleteText(event.target.value)} autoComplete="off" /></label>}<div className="flex gap-2"><button className="secondary-button flex-1 justify-center" onClick={() => { setConfirmAction(null); setDeleteText(""); }}>{t("common.cancel")}</button><button className="danger-button flex-1 justify-center" disabled={busy || (confirmAction === "delete" && deleteText !== "DELETE")} onClick={() => void confirmDestructiveAction()}>{busy ? t("dt.working") : confirmAction === "clear" ? t("dt.clearBtn") : t("settings.deleteAccount")}</button></div></section></div>}
      {privacyOpen && <div className="settings-confirm-backdrop"><section role="dialog" aria-modal="true" aria-labelledby="privacy-title" className="settings-confirm-card"><h3 id="privacy-title">{t("pv.title")}</h3><p>{t("pv.body")}</p><button className="primary-button mt-4 w-full justify-center" onClick={() => setPrivacyOpen(false)}>{t("common.done")}</button></section></div>}
    </section>
  );
}

function SettingsRow({ icon: Icon, title, detail, onClick, trailing = <ChevronRight size={17} />, danger = false }: { icon: typeof Wallet; title: string; detail: string; onClick: () => void; trailing?: ReactNode; danger?: boolean }) {
  return <button type="button" className={`settings-row ${danger ? "danger" : ""}`} onClick={onClick}><span className="settings-icon"><Icon size={19} /></span><span className="settings-row-copy"><strong>{title}</strong><small>{detail}</small></span><span className="settings-row-trailing">{trailing}</span></button>;
}

function SettingsToggle({ icon: Icon, title, detail, checked, onChange }: { icon: typeof Wallet; title: string; detail: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <div className="settings-row"><span className="settings-icon"><Icon size={19} /></span><span className="settings-row-copy"><strong>{title}</strong><small>{detail}</small></span><button type="button" role="switch" aria-checked={checked} aria-label={title} className={`settings-switch ${checked ? "on" : ""}`} onClick={() => onChange(!checked)}><span /></button></div>;
}
