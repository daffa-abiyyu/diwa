"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";

import { getFirebaseClient, isFirebaseConfigured } from "@/lib/firebase/client";

type AuthState = {
  status: "loading" | "authenticated" | "unauthenticated" | "unconfigured";
  user: User | null;
  signOutUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const [status, setStatus] = useState<AuthState["status"]>(() =>
    isFirebaseConfigured() ? "loading" : "unconfigured",
  );

  useEffect(() => {
    const client = getFirebaseClient();

    if (!client) {
      return;
    }

    void getRedirectResult(client.auth).catch((error: unknown) => {
      console.error("[DIWA AUTH REDIRECT ERROR]", error);
    });

    return onAuthStateChanged(
      client.auth,
      (nextUser) => {
        setUser(nextUser);
        setStatus(nextUser ? "authenticated" : "unauthenticated");
      },
      (error) => {
        console.error("[DIWA AUTH ERROR]", error);
      },
    );
  }, []);

  async function signOutUser() {
    const client = getFirebaseClient();

    if (!client) return;

    try {
      await signOut(client.auth);

      setUser(null);
      setStatus("unauthenticated");
    } catch (error) {
      console.error("[DIWA LOGOUT ERROR]", error);

      throw error;
    }
  }

  return (
    <AuthContext.Provider value={{ status, user, signOutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return value;
}
