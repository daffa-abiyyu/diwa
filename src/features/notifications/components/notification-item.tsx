"use client";

import {
  ArrowLeftRight,
  CheckCheck,
  CloudOff,
  Landmark,
  Trash2,
  TriangleAlert,
  Wifi,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslation } from "@/components/providers/language-provider";
import type { RenderedNotification } from "../hooks/use-notifications";
import type { NotificationKind } from "../types";

const ICONS: Record<NotificationKind, LucideIcon> = {
  transactionSaved: ArrowLeftRight,
  transactionUpdated: ArrowLeftRight,
  transactionDeleted: Trash2,
  accountAdded: Landmark,
  accountUpdated: Landmark,
  accountArchived: Landmark,
  accountRestored: Landmark,
  syncConflict: TriangleAlert,
  syncPaused: CloudOff,
  wentOffline: WifiOff,
  backOnline: Wifi,
};

const TONES: Record<NotificationKind, string> = {
  transactionSaved: "notif-tone-primary",
  transactionUpdated: "notif-tone-primary",
  transactionDeleted: "notif-tone-danger",
  accountAdded: "notif-tone-success",
  accountUpdated: "notif-tone-primary",
  accountArchived: "notif-tone-muted",
  accountRestored: "notif-tone-success",
  syncConflict: "notif-tone-warning",
  syncPaused: "notif-tone-warning",
  wentOffline: "notif-tone-muted",
  backOnline: "notif-tone-success",
};

type NotificationItemProps = {
  rendered: RenderedNotification;
  /** Tighter spacing for the header popover. */
  compact?: boolean;
  /** Show the explicit "mark as read" control (full page). */
  showMarkRead?: boolean;
  onOpen: (rendered: RenderedNotification) => void;
  onMarkRead: (id: string) => void;
};

export function NotificationItem({
  rendered,
  compact = false,
  showMarkRead = false,
  onOpen,
  onMarkRead,
}: NotificationItemProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { item, title, body, time } = rendered;
  const Icon = ICONS[item.kind];

  return (
    <motion.li
      layout={reduceMotion ? false : "position"}
      className="notif-row"
      data-unread={!item.read}
      data-compact={compact}
    >
      <motion.button
        type="button"
        className="notif-main"
        onClick={() => onOpen(rendered)}
        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      >
        <span className={`notif-icon ${TONES[item.kind]}`} aria-hidden="true">
          <Icon size={compact ? 16 : 18} strokeWidth={2.4} />
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="notif-title">
            {title}
            {!item.read && (
              <>
                <span className="notif-dot" aria-hidden="true" />
                <span className="sr-only">{t("notif.unreadMark")}</span>
              </>
            )}
          </span>
          <span className="notif-body">{body}</span>
          <span className="notif-time">{time}</span>
        </span>
      </motion.button>
      {showMarkRead && !item.read && (
        <button
          type="button"
          className="notif-mark"
          onClick={() => onMarkRead(item.id)}
          aria-label={`${t("notif.markRead")}: ${title}`}
          title={t("notif.markRead")}
        >
          <CheckCheck size={16} aria-hidden="true" />
        </button>
      )}
    </motion.li>
  );
}
