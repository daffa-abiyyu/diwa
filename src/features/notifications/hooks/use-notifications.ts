"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import {
  NOTIFICATION_DESCRIPTORS,
  getNotificationError,
  getNotificationItems,
  markAllNotificationsRead,
  markNotificationRead,
  resetNotifications,
  subscribeToNotificationFeed,
} from "../services/notification.service";
import type {
  AppNotification,
  NotificationDescriptor,
  NotificationStatus,
} from "../types";
import { useMounted } from "@/hooks/use-mounted";

const NOOP_UNSUBSCRIBE = () => {};

export function useNotifications(userId: string) {
  const mounted = useMounted();
  const subscribe = useMemo(
    () => (listener: () => void) =>
      userId ? subscribeToNotificationFeed(userId, listener) : NOOP_UNSUBSCRIBE,
    [userId],
  );
  const items = useSyncExternalStore(
    subscribe,
    () => getNotificationItems(userId),
    () => getNotificationItems(""),
  );
  const hasError = useSyncExternalStore(
    subscribe,
    () => getNotificationError(userId),
    () => false,
  );
  const status: NotificationStatus = !mounted ? "loading" : hasError ? "error" : "ready";
  const unreadCount = useMemo(() => items.filter((item) => !item.read).length, [items]);

  const markRead = useCallback((id: string) => markNotificationRead(userId, id), [userId]);
  const markAllRead = useCallback(() => markAllNotificationsRead(userId), [userId]);
  const reset = useCallback(() => resetNotifications(userId), [userId]);

  return { items, unreadCount, status, markRead, markAllRead, reset };
}

export type RenderedNotification = {
  item: AppNotification;
  descriptor: NotificationDescriptor;
  title: string;
  body: string;
  time: string;
};

/** Turns stored notifications into localized text; re-runs when the language changes. */
export function useRenderNotification() {
  const { t } = useTranslation();
  const { rupiah, dateTime } = useFormat();
  return useCallback(
    (item: AppNotification): RenderedNotification => {
      const descriptor = NOTIFICATION_DESCRIPTORS[item.kind];
      const params = { ...item.params };
      if (typeof params.amount === "number") params.amount = rupiah(params.amount);
      const elapsed = Date.now() - new Date(item.createdAt).getTime();
      const minutes = Math.floor(elapsed / 60_000);
      const time =
        minutes < 1
          ? t("notif.justNow")
          : minutes < 60
            ? t("notif.minutesAgo", { count: minutes })
            : minutes < 60 * 24
              ? t("notif.hoursAgo", { count: Math.floor(minutes / 60) })
              : minutes < 60 * 24 * 7
                ? t("notif.daysAgo", { count: Math.floor(minutes / (60 * 24)) })
                : dateTime(item.createdAt);
      return {
        item,
        descriptor,
        title: t(descriptor.titleKey),
        body: t(descriptor.bodyKey, params),
        time,
      };
    },
    [t, rupiah, dateTime],
  );
}
