"use client";

import { ChevronDown, Settings2 } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { ThemeSwitcher } from "@/components/shared/theme-switcher";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NotificationPopover } from "@/features/notifications/components/notification-popover";
import type { WalletView } from "@/stores/wallet-ui-store";

type HeaderProps = {
  userId: string;
  displayName?: string | null;
  email?: string | null;
  onNavigate: (view: WalletView) => void;
  onProfile: () => void;
};

export function DesktopHeader({ userId, displayName, email, onNavigate, onProfile }: HeaderProps) {
  const { t } = useTranslation();
  const initials = (displayName || email || "D").slice(0, 2).toUpperCase();
  return (
    <section className="dashboard-welcome hidden md:flex">
      <div className="ml-auto flex items-center gap-2">
        <NotificationPopover userId={userId} onNavigate={onNavigate} />
        <Popover>
          <PopoverTrigger className="avatar-trigger" aria-label={t("header.openSettings")}>
            <span className="avatar-chip">{initials}</span>
            <ChevronDown size={14} strokeWidth={3} aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent aria-label={t("header.quickSettings")}>
            <div className="quick-section">
              <p className="quick-label">{t("header.theme")}</p>
              <ThemeSwitcher layoutId="desktop-theme" />
            </div>
            <div className="quick-section">
              <p className="quick-label">{t("header.language")}</p>
              <LanguageSwitcher idPrefix="desktop-language" />
            </div>
            <div className="quick-section">
              <button type="button" className="quick-item" onClick={onProfile}>
                <Settings2 size={17} aria-hidden="true" />
                {t("header.settings")}
              </button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </section>
  );
}
