"use client";

import { useState } from "react";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { WalletView } from "@/stores/wallet-ui-store";
import { useNotifications, useRenderNotification } from "../hooks/use-notifications";
import { NotificationItem } from "./notification-item";

const PREVIEW_LIMIT = 4;

type NotificationPopoverProps = {
  userId: string;
  onNavigate: (view: WalletView) => void;
};

/** Bell button + compact notification preview. Shared by the mobile and desktop headers. */
export function NotificationPopover({ userId, onNavigate }: NotificationPopoverProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { items, unreadCount, status, markRead, markAllRead } = useNotifications(userId);
  const render = useRenderNotification();
  const preview = items.slice(0, PREVIEW_LIMIT);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className="icon-button notif-trigger"
        aria-label={
          unreadCount > 0 ? t("notif.openWithCount", { count: unreadCount }) : t("notif.open")
        }
      >
        <Bell size={18} strokeWidth={2.4} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="notif-badge" aria-hidden="true">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent className="notif-panel" aria-label={t("notif.title")}>
        <div className="notif-panel-head">
          <div className="min-w-0">
            <h2 className="text-sm font-black">{t("notif.title")}</h2>
            <p className="text-caption text-muted-foreground">
              {unreadCount > 0 ? t("notif.unreadCount", { count: unreadCount }) : t("notif.allRead")}
            </p>
          </div>
          <button
            type="button"
            className="notif-text-button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={14} aria-hidden="true" />
            {t("notif.markAllRead")}
          </button>
        </div>

        {preview.length === 0 ? (
          <div className="notif-empty compact">
            <span className="notif-empty-icon" aria-hidden="true">
              <Inbox size={18} />
            </span>
            <p className="text-sm font-bold">
              {status === "loading" ? t("notif.loading") : t("notif.empty")}
            </p>
          </div>
        ) : (
          <ul className="notif-list" aria-label={t("notif.listAria")}>
            {preview.map((item) => (
              <NotificationItem
                key={item.id}
                compact
                rendered={render(item)}
                onMarkRead={markRead}
                onOpen={(rendered) => {
                  markRead(rendered.item.id);
                  setOpen(false);
                  onNavigate(rendered.descriptor.view);
                }}
              />
            ))}
          </ul>
        )}

        <button
          type="button"
          className="notif-see-all"
          onClick={() => {
            setOpen(false);
            onNavigate("notifications");
          }}
        >
          {t("notif.seeAll")}
        </button>
      </PopoverContent>
    </Popover>
  );
}
