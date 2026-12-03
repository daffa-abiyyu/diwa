import type { WalletView } from "@/stores/wallet-ui-store";
import type { TranslationKey } from "@/lib/i18n/translations";

export type NotificationKind =
  | "transactionSaved"
  | "transactionUpdated"
  | "transactionDeleted"
  | "accountAdded"
  | "accountUpdated"
  | "accountArchived"
  | "accountRestored"
  | "syncConflict"
  | "syncPaused"
  | "wentOffline"
  | "backOnline";

export type NotificationGroup = "transaction" | "account" | "sync";

export type NotificationParams = Record<string, string | number>;

/** Stored shape. Text is never stored: it is rendered from `kind` + `params` so a language switch updates old entries too. */
export type AppNotification = {
  id: string;
  kind: NotificationKind;
  params: NotificationParams;
  createdAt: string;
  read: boolean;
};

export type NotificationDescriptor = {
  group: NotificationGroup;
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  /** Where tapping the notification takes the person (existing app view). */
  view: WalletView;
};

export type NotificationFilter = "all" | "unread" | "read";
export type NotificationStatus = "loading" | "ready" | "error";
