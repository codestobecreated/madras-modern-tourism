"use client";

// Signed-in user and demo accounts, kept in this browser's localStorage until a real backend exists.
// Passwords are stored only as SHA-256 hashes; the backend must replace this with proper server-side auth.

import { useSyncExternalStore } from "react";

export type User = { name: string; phone: string; email?: string };
type Account = User & { email: string; passwordHash: string };

const userKey = "mmt-user";
const accountsKey = "mmt-accounts";

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string | null) => {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // storage blocked: nothing is remembered
  }
};

/** The signed-in user (null on the server and when signed out). */
export function useUser(): User | null {
  const stored = useSyncExternalStore(subscribe, () => read(userKey), () => null);
  return stored ? (JSON.parse(stored) as User) : null;
}

export function setUser(u: User | null) {
  write(userKey, u ? JSON.stringify(u) : null);
  listeners.forEach((fn) => fn());
}

export const isSignedIn = () => !!read(userKey);

async function hash(password: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

const accounts = (): Account[] => {
  try {
    return JSON.parse(read(accountsKey) ?? "[]") as Account[];
  } catch {
    return [];
  }
};

/** Name shown for an email-only account: the part before @, tidied up. */
export const nameFromEmail = (email: string) =>
  email.split("@")[0].replace(/[._-]+/g, " ").replace(/\d+/g, "").trim().replace(/\b\w/g, (c) => c.toUpperCase()) || "Traveller";

/** Creates (or updates) a demo account and signs it in. */
export async function register(email: string, phone: string, password: string, name = nameFromEmail(email)) {
  const key = email.trim().toLowerCase();
  const list = accounts().filter((a) => a.email !== key);
  list.push({ email: key, phone, name, passwordHash: await hash(password) });
  write(accountsKey, JSON.stringify(list));
  setUser({ name, phone, email: key });
}

/** Signs in with email and password; returns false when they don't match an account in this browser. */
export async function signInWithPassword(email: string, password: string) {
  const key = email.trim().toLowerCase();
  const found = accounts().find((a) => a.email === key);
  if (!found || found.passwordHash !== (await hash(password))) return false;
  setUser({ name: found.name, phone: found.phone, email: found.email });
  return true;
}
