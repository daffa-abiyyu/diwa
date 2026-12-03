import type {
  AppNotification,
  NotificationDescriptor,
  NotificationKind,
  NotificationParams,
} from "../types";

const STORAGE_PREFIX = "diwa-notifications-v1";
const MAX_NOTIFICATIONS = 50;
const DEDUPE_WINDOW_MS = 10 * 60 * 1000;

export const NOTIFICATION_DESCRIPTORS: Record<NotificationKind, NotificationDescriptor> = {
  transactionSaved: { group: "transaction", titleKey: "notif.tx.saved.title", bodyKey: "notif.tx.saved.body", view: "transactions" },
  transactionUpdated: { group: "transaction", titleKey: "notif.tx.updated.title", bodyKey: "notif.tx.updated.body", view: "transactions" },
  transactionDeleted: { group: "transaction", titleKey: "notif.tx.deleted.title", bodyKey: "notif.tx.deleted.body", view: "transactions" },
  accountAdded: { group: "account", titleKey: "notif.acc.added.title", bodyKey: "notif.acc.added.body", view: "accounts" },
  accountUpdated: { group: "account", titleKey: "notif.acc.updated.title", bodyKey: "notif.acc.updated.body", view: "accounts" },
  accountArchived: { group: "account", titleKey: "notif.acc.archived.title", bodyKey: "notif.acc.archived.body", view: "accounts" },
  accountRestored: { group: "account", titleKey: "notif.acc.restored.title", bodyKey: "notif.acc.restored.body", view: "accounts" },
  syncConflict: { group: "sync", titleKey: "notif.sync.conflict.title", bodyKey: "notif.sync.conflict.body", view: "settings" },
  syncPaused: { group: "sync", titleKey: "notif.sync.paused.title", bodyKey: "notif.sync.paused.body", view: "settings" },
  wentOffline: { group: "sync", titleKey: "notif.sync.offline.title", bodyKey: "notif.sync.offline.body", view: "settings" },
  backOnline: { group: "sync", titleKey: "notif.sync.online.title", bodyKey: "notif.sync.online.body", view: "settings" },
};

type UserState = { items: AppNotification[]; error: boolean };

const EMPTY: AppNotification[] = [];
const states = new Map<string, UserState>();
const listeners = new Map<string, Set<() => void>>();

function storageKey(userId: string) {
  return `${STORAGE_PREFIX}:${userId}`;
}

function isNotification(value: unknown): value is AppNotification {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<AppNotification>;
  return (
    typeof item.id === "string" &&
    typeof item.kind === "string" &&
    item.kind in NOTIFICATION_DESCRIPTORS &&
    typeof item.createdAt === "string" &&
    typeof item.read === "boolean" &&
    typeof item.params === "object" &&
    item.params !== null
  );
}

function load(userId: string): UserState {
  const cached = states.get(userId);
  if (cached) return cached;
  let state: UserState = { items: EMPTY, error: false };
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.every(isNotification)) {
        state = { items: EMPTY, error: true };
      } else {
        state = { items: parsed, error: false };
      }
    }
  } catch {
    state = { items: EMPTY, error: true };
  }
  states.set(userId, state);
  return state;
}

function commit(userId: string, items: AppNotification[]) {
  states.set(userId, { items, error: false });
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(items));
  } catch {
    /* Keep the in-memory list usable when storage is unavailable. */
  }
  listeners.get(userId)?.forEach((notify) => notify());
}

export function subscribeToNotificationFeed(userId: string, listener: () => void) {
  const set = listeners.get(userId) ?? new Set<() => void>();
  set.add(listener);
  listeners.set(userId, set);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey(userId)) return;
    states.delete(userId);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    set.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getNotificationItems(userId: string): AppNotification[] {
  if (typeof window === "undefined") return EMPTY;
  return load(userId).items;
}

export function getNotificationError(userId: string): boolean {
  if (typeof window === "undefined") return false;
  return load(userId).error;
}

export function pushNotification(
  userId: string,
  kind: NotificationKind,
  params: NotificationParams = {},
) {
  // Connectivity/sync events can fire repeatedly; don't stack identical unread ones.
  const latest = load(userId).items[0];
  if (
    NOTIFICATION_DESCRIPTORS[kind].group === "sync" &&
    latest &&
    latest.kind === kind &&
    !latest.read &&
    JSON.stringify(latest.params) === JSON.stringify(params) &&
    Date.now() - new Date(latest.createdAt).getTime() < DEDUPE_WINDOW_MS
  ) {
    return;
  }
  const entry: AppNotification = {
    id: crypto.randomUUID(),
    kind,
    params,
    createdAt: new Date().toISOString(),
    read: false,
  };
  commit(userId, [entry, ...load(userId).items].slice(0, MAX_NOTIFICATIONS));
}

export function markNotificationRead(userId: string, id: string) {
  const items = load(userId).items;
  if (!items.some((item) => item.id === id && !item.read)) return;
  commit(userId, items.map((item) => (item.id === id ? { ...item, read: true } : item)));
}

export function markAllNotificationsRead(userId: string) {
  const items = load(userId).items;
  if (!items.some((item) => !item.read)) return;
  commit(userId, items.map((item) => (item.read ? item : { ...item, read: true })));
}

/** Recovery for unreadable stored data. */
export function resetNotifications(userId: string) {
  commit(userId, []);
}
