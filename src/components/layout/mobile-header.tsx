"use client";

import { useState, type ReactNode } from "react";
import {
  ChevronDown,
  CircleHelp,
  Languages,
  LogOut,
  Palette,
  Settings2,
  SunMoon,
  Wallet,
} from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";
import { AccentPicker } from "@/components/shared/accent-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NotificationPopover } from "@/features/notifications/components/notification-popover";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { WalletView } from "@/stores/wallet-ui-store";

type HeaderProps = {
  title: string;
  userId: string;
  displayName?: string | null;
  email?: string | null;
  onNavigate: (view: WalletView) => void;
  onProfile: () => void;
  onHelp?: () => void;
  onLogout: () => void | Promise<void>;
};

function QuickLabel({ icon, labelKey }: { icon: ReactNode; labelKey: TranslationKey }) {
  const { t } = useTranslation();
  return (
    <p className="quick-label">
      {icon}
      {t(labelKey)}
    </p>
  );
}

/** Compact sticky top bar for mobile: brand + page title, notification preview and the quick-settings profile panel. */
export function MobileHeader({
  title,
  userId,
  displayName,
  email,
  onNavigate,
  onProfile,
  onHelp,
  onLogout,
}: HeaderProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const accountName = displayName?.trim() || email?.trim() || t("header.account");
  const initials = (displayName || email || "D").trim().slice(0, 2).toUpperCase();

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="mobile-topbar md:hidden">
      <div className="mobile-topbar-inner">
        <div className="brand-mark" aria-hidden="true">
          <Wallet size={20} strokeWidth={2.4} />
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-micro font-black uppercase tracking-[0.14em] text-muted-foreground">diwa</p>
          <h1 className="truncate text-base font-black tracking-tight">{title}</h1>
        </div>

        <NotificationPopover userId={userId} onNavigate={onNavigate} />

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="avatar-trigger" aria-label={t("header.openAccountMenu")}>
            <span className="avatar-chip">{initials}</span>
            <ChevronDown size={14} strokeWidth={3} aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent className="profile-panel" aria-label={t("header.quickSettings")}>
            <div className="profile-account">
              <span className="avatar-chip profile-avatar">{initials}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-black">{accountName}</p>
                {email && <p className="truncate text-caption text-muted-foreground">{email}</p>}
              </div>
            </div>

            <div className="quick-section">
              <QuickLabel icon={<SunMoon size={12} />} labelKey="header.theme" />
              <ThemeSwitcher layoutId="quick-theme" size="sm" />
            </div>

            <div className="quick-section">
              <QuickLabel icon={<Languages size={12} />} labelKey="header.language" />
              <LanguageSwitcher idPrefix="quick-language" compact className="w-full" />
            </div>

            <div className="quick-section">
              <QuickLabel icon={<Palette size={12} />} labelKey="accent.title" />
              <AccentPicker />
            </div>

            <div className="quick-section quick-menu">
              <button
                type="button"
                className="quick-item"
                onClick={() => {
                  setOpen(false);
                  onProfile();
                }}
              >
                <Settings2 size={16} aria-hidden="true" />
                {t("header.accountSettings")}
              </button>
              {onHelp && (
                <button
                  type="button"
                  className="quick-item"
                  onClick={() => {
                    setOpen(false);
                    onHelp();
                  }}
                >
                  <CircleHelp size={16} aria-hidden="true" />
                  {t("header.help")}
                </button>
              )}
              <button
                type="button"
                className="quick-item"
                data-danger="true"
                disabled={isLoggingOut}
                onClick={() => void handleLogout()}
              >
                <LogOut size={16} aria-hidden="true" />
                {isLoggingOut ? t("header.loggingOut") : t("header.logout")}
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
