"use client";

import {
  getApps,
  initializeApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";

import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  indexedDBLocalPersistence,
  browserPopupRedirectResolver,
  type Auth,
} from "firebase/auth";

import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

type FirebaseClient = {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
};

const currentHostname =
  typeof window !== "undefined" ? window.location.hostname : "";

const useAppDomainAsAuthDomain = [
  "diwa-digital-wallet.vercel.app",
  "2dzxrjwm-3000.asse.devtunnels.ms",
].includes(currentHostname);

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,

  authDomain: useAppDomainAsAuthDomain
    ? currentHostname
    : process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,

  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const requiredConfigValues = Object.values(firebaseConfig);

export function isFirebaseConfigured() {
  return requiredConfigValues.every((value) => Boolean(value));
}

let cachedClient: FirebaseClient | null = null;

export function getFirebaseClient(): FirebaseClient | null {
  if (typeof window === "undefined" || !isFirebaseConfigured()) {
    return null;
  }

  if (cachedClient) return cachedClient;

  const app =
    getApps().find((entry) => entry.name === "[DEFAULT]") ||
    initializeApp(firebaseConfig);

  let auth: Auth;

  try {
    auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "auth/already-initialized"
    ) {
      auth = getAuth(app);
    } else {
      throw error;
    }
  }

  cachedClient = {
    app,
    auth,
    db: getFirestore(app),
    storage: getStorage(app),
  };

  return cachedClient;
}
