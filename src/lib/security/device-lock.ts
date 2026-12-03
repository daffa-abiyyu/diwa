import { LocalizedError } from "@/lib/i18n/errors";
export type DeviceLockSettings = {
  enabled: boolean;
  pinSalt: string | null;
  pinHash: string | null;
  autoLockMinutes: number;
  biometricCredentialId: string | null;
  failedBiometricAttempts: number;
  hideSensitive: boolean;
};

export const DEFAULT_DEVICE_LOCK_SETTINGS: DeviceLockSettings = {
  enabled: false,
  pinSalt: null,
  pinHash: null,
  autoLockMinutes: 1,
  biometricCredentialId: null,
  failedBiometricAttempts: 0,
  hideSensitive: false,
};

const lockSnapshots = new Map<string, string>();
const initializedUsers = new Set<string>();
const lockListeners = new Map<string, Set<() => void>>();
const storageKey = (uid: string) => `diwa-device-security:${uid}`;

export function getDeviceLockSnapshot(uid: string) {
  if (typeof window === "undefined") return JSON.stringify(DEFAULT_DEVICE_LOCK_SETTINGS);
  if (!initializedUsers.has(uid)) {
    try {
      const stored = localStorage.getItem(storageKey(uid));
      const parsed = stored ? JSON.parse(stored) as Partial<DeviceLockSettings> : {};
      lockSnapshots.set(uid, JSON.stringify({ ...DEFAULT_DEVICE_LOCK_SETTINGS, ...parsed }));
    } catch {
      lockSnapshots.set(uid, JSON.stringify(DEFAULT_DEVICE_LOCK_SETTINGS));
    }
    initializedUsers.add(uid);
  }
  return lockSnapshots.get(uid) || JSON.stringify(DEFAULT_DEVICE_LOCK_SETTINGS);
}

export function subscribeToDeviceLock(uid: string, listener: () => void) {
  const listeners = lockListeners.get(uid) || new Set<() => void>();
  listeners.add(listener);
  lockListeners.set(uid, listeners);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey(uid)) return;
    lockSnapshots.delete(uid);
    initializedUsers.delete(uid);
    lockListeners.get(uid)?.forEach((notify) => notify());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) lockListeners.delete(uid);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateDeviceLockSettings(uid: string, patch: Partial<DeviceLockSettings>) {
  const current = JSON.parse(getDeviceLockSnapshot(uid)) as DeviceLockSettings;
  const next = { ...current, ...patch };
  const snapshot = JSON.stringify(next);
  lockSnapshots.set(uid, snapshot);
  initializedUsers.add(uid);
  try { localStorage.setItem(storageKey(uid), snapshot); } catch { /* This device keeps the in-memory setting for this session. */ }
  lockListeners.get(uid)?.forEach((listener) => listener());
  return next;
}

export type NotificationPreferences = {
  enabled: boolean;
  transactionReminder: boolean;
  recurringTransactions: boolean;
  weeklyReview: boolean;
  syncStatus: boolean;
  backupReminder: boolean;
  financialInsights: boolean;
};

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  enabled: false,
  transactionReminder: true,
  recurringTransactions: true,
  weeklyReview: true,
  syncStatus: true,
  backupReminder: true,
  financialInsights: true,
};

const notificationSnapshots = new Map<string, string>();
const notificationInitializedUsers = new Set<string>();
const notificationListeners = new Map<string, Set<() => void>>();
const notificationStorageKey = (uid: string) => `diwa-notification-preferences:${uid}`;

export function getNotificationSnapshot(uid: string) {
  if (typeof window === "undefined") return JSON.stringify(DEFAULT_NOTIFICATION_PREFERENCES);
  if (!notificationInitializedUsers.has(uid)) {
    try {
      const stored = localStorage.getItem(notificationStorageKey(uid));
      notificationSnapshots.set(uid, JSON.stringify({ ...DEFAULT_NOTIFICATION_PREFERENCES, ...(stored ? JSON.parse(stored) as Partial<NotificationPreferences> : {}) }));
    } catch {
      notificationSnapshots.set(uid, JSON.stringify(DEFAULT_NOTIFICATION_PREFERENCES));
    }
    notificationInitializedUsers.add(uid);
  }
  return notificationSnapshots.get(uid) || JSON.stringify(DEFAULT_NOTIFICATION_PREFERENCES);
}

export function subscribeToNotifications(uid: string, listener: () => void) {
  const listeners = notificationListeners.get(uid) || new Set<() => void>();
  listeners.add(listener);
  notificationListeners.set(uid, listeners);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== notificationStorageKey(uid)) return;
    notificationSnapshots.delete(uid);
    notificationInitializedUsers.delete(uid);
    notificationListeners.get(uid)?.forEach((notify) => notify());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) notificationListeners.delete(uid);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateNotificationPreferences(uid: string, patch: Partial<NotificationPreferences>) {
  const current = JSON.parse(getNotificationSnapshot(uid)) as NotificationPreferences;
  const next = { ...current, ...patch };
  const snapshot = JSON.stringify(next);
  notificationSnapshots.set(uid, snapshot);
  notificationInitializedUsers.add(uid);
  try { localStorage.setItem(notificationStorageKey(uid), snapshot); } catch { /* In-memory preferences remain active until this tab closes. */ }
  notificationListeners.get(uid)?.forEach((listener) => listener());
  return next;
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string) {
  return new Uint8Array(hex.match(/.{1,2}/g)?.map((byte) => Number.parseInt(byte, 16)) || []);
}

export async function hashDevicePin(pin: string, salt = bytesToHex(crypto.getRandomValues(new Uint8Array(16)))) {
  if (!/^[0-9]{6}$/.test(pin)) throw new LocalizedError("errors.pinDigits", "PIN must contain 6 digits.");
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: hexToBytes(salt), iterations: 180_000, hash: "SHA-256" }, material, 256);
  return { salt, hash: bytesToHex(new Uint8Array(bits)) };
}

export async function verifyDevicePin(pin: string, settings: DeviceLockSettings) {
  if (!settings.pinSalt || !settings.pinHash) return false;
  const result = await hashDevicePin(pin, settings.pinSalt);
  return result.hash === settings.pinHash;
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string) {
  const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function registerLocalBiometric(userId: string) {
  if (!window.isSecureContext || !window.PublicKeyCredential || !navigator.credentials?.create) {
    throw new LocalizedError("errors.bioUnsupported", "Biometric unlock isn't supported in this browser or device.");
  }
  const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.();
  if (!available) throw new LocalizedError("errors.bioNoAuthenticator", "This device doesn't have a supported biometric authenticator.");
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: { name: "diwa — Digital Wallet", id: window.location.hostname },
      user: { id: new TextEncoder().encode(userId), name: `diwa-${userId}`, displayName: "diwa user" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" },
      timeout: 60_000,
      attestation: "none",
    },
  });
  if (!(credential instanceof PublicKeyCredential)) throw new LocalizedError("errors.bioCanceled", "Biometric setup was canceled.");
  return toBase64Url(new Uint8Array(credential.rawId));
}

export async function verifyLocalBiometric(credentialId: string) {
  if (!navigator.credentials?.get) throw new LocalizedError("errors.bioUnsupportedBrowser", "Biometric unlock isn't supported in this browser.");
  const credential = await navigator.credentials.get({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: "public-key", id: fromBase64Url(credentialId) }],
      userVerification: "required",
      timeout: 60_000,
    },
  });
  return credential instanceof PublicKeyCredential;
}
