"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { AlertCircle, CheckCheck, Inbox } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";
import { PageHeader } from "@/components/layout/page-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Skeleton } from "@/components/ui/skeleton";
import type { WalletView } from "@/stores/wallet-ui-store";
import { useNotifications, useRenderNotification } from "../hooks/use-notifications";
import type { NotificationFilter } from "../types";
import { NotificationItem } from "./notification-item";

type NotificationsPageProps = {
  userId: string;
  onNavigate: (view: WalletView) => void;
};

export function NotificationsPage({ userId, onNavigate }: NotificationsPageProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const { items, unreadCount, status, markRead, markAllRead, reset } = useNotifications(userId);
  const render = useRenderNotification();

  const visible = items.filter((item) =>
    filter === "all" ? true : filter === "unread" ? !item.read : item.read,
  );

  const emptyTitle =
    filter === "unread"
      ? t("notif.emptyUnread")
      : filter === "read"
        ? t("notif.emptyRead")
        : t("notif.empty");

  return (
    <section className="notif-page">
      <PageHeader
        title={t("notif.title")}
        description={t("notif.desc")}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <span className="notif-count-pill" aria-live="polite">
              {unreadCount > 0 ? t("notif.unreadCount", { count: unreadCount }) : t("notif.allRead")}
            </span>
            <button
              type="button"
              className="secondary-button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={16} aria-hidden="true" />
              {t("notif.markAllRead")}
            </button>
          </div>
        }
      />

      <SegmentedControl<NotificationFilter>
        value={filter}
        onValueChange={setFilter}
        ariaLabel={t("notif.filterAria")}
        layoutId="notification-filter"
        className="mb-4"
        options={[
          { value: "all", label: t("notif.filterAll") },
          { value: "unread", label: t("notif.filterUnread") },
          { value: "read", label: t("notif.filterRead") },
        ]}
      />

      <div className="surface-card notif-card">
        {status === "loading" && (
          <div role="status" aria-label={t("notif.loading")} className="space-y-3 p-4">
            {[0, 1, 2].map((key) => (
              <Skeleton key={key} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        )}

        {status === "error" && (
          <div role="alert" className="notif-empty">
            <span className="notif-empty-icon notif-tone-danger" aria-hidden="true">
              <AlertCircle size={22} />
            </span>
            <p className="text-sm font-black">{t("notif.errorTitle")}</p>
            <p className="max-w-xs text-xs text-muted-foreground">{t("notif.errorDesc")}</p>
            <button type="button" className="primary-button mt-2" onClick={reset}>
              {t("notif.errorRetry")}
            </button>
          </div>
        )}

        {status === "ready" && visible.length === 0 && (
          <div className="notif-empty">
            <span className="notif-empty-icon" aria-hidden="true">
              <Inbox size={22} />
            </span>
            <p className="text-sm font-black">{emptyTitle}</p>
            {filter === "all" && (
              <p className="max-w-xs text-xs text-muted-foreground">{t("notif.emptyDesc")}</p>
            )}
          </div>
        )}

        {status === "ready" && visible.length > 0 && (
          <ul className="notif-list" aria-label={t("notif.listAria")}>
            <AnimatePresence initial={false}>
              {visible.map((item) => (
                <NotificationItem
                  key={item.id}
                  showMarkRead
                  rendered={render(item)}
                  onMarkRead={markRead}
                  onOpen={(rendered) => {
                    markRead(rendered.item.id);
                    onNavigate(rendered.descriptor.view);
                  }}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </section>
  );
}
