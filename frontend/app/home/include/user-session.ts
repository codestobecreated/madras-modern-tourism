"use client";

// Signed-in user (kept in this browser) and customer accounts. Accounts live in the backend's accounts app
// (passwords stored there only as secure hashes). When the backend cannot be reached, the old browser-only
// demo accounts are used instead, so sign-up and sign-in keep working.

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

type Errors = { email?: string; phone?: string; password?: string };
type ApiResult = { status: number; body: { user?: User; errors?: Errors & { form?: string } } } | null;

/** POST to the backend accounts API (through the site's /backend-api rewrite); null when it cannot be reached. */
async function accountsApi(path: string, data: Record<string, unknown>): Promise<ApiResult> {
  try {
    const res = await fetch(`/backend-api/accounts/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(8000),
    });
    if (res.status >= 500) return null;
    return { status: res.status, body: await res.json() };
  } catch {
    return null;
  }
}

const signInAs = (u: User) => setUser({ name: u.name, phone: u.phone, email: u.email ?? undefined });

/**
 * Creates an account (welcome popup) and signs it in. Returns field errors (e.g. email already registered)
 * or null on success.
 */
export async function register(email: string, phone: string, password: string, name = nameFromEmail(email)): Promise<Errors | null> {
  const api = await accountsApi("register", { email: email.trim(), phone, password, name, source: "popup" });
  if (api) {
    if (api.body.user) {
      signInAs(api.body.user);
      return null;
    }
    const e = api.body.errors ?? {};
    return e.email || e.phone || e.password ? e : { email: e.form ?? "Could not create the account. Please try again." };
  }
  await registerLocally(email, phone, password, name);
  return null;
}

/** Offline fallback: a demo account kept only in this browser. */
async function registerLocally(email: string, phone: string, password: string, name: string) {
  const key = email.trim().toLowerCase();
  const list = accounts().filter((a) => a.email !== key);
  list.push({ email: key, phone, name, passwordHash: await hash(password) });
  write(accountsKey, JSON.stringify(list));
  setUser({ name, phone, email: key });
}

/** Signs in with email and password. Returns null on success, otherwise the message to show. */
export async function signInWithPassword(email: string, password: string): Promise<string | null> {
  const api = await accountsApi("login", { email: email.trim(), password });
  if (api?.body.user) {
    signInAs(api.body.user);
    return null;
  }
  // Backend down, or no backend account yet: try a demo account made in this browser.
  if (await signInLocally(email, password)) return null;
  return api?.body.errors?.password ?? "Email or password is not correct.";
}

async function signInLocally(email: string, password: string) {
  const key = email.trim().toLowerCase();
  const found = accounts().find((a) => a.email === key);
  if (!found || found.passwordHash !== (await hash(password))) return false;
  setUser({ name: found.name, phone: found.phone, email: found.email });
  return true;
}

/** After the mobile OTP step: records the customer in the backend and returns the saved details (name). */
export async function savePhoneAccount(u: User): Promise<User | null> {
  const api = await accountsApi("phone", { name: u.name, phone: u.phone, email: u.email });
  return api?.body.user ?? null;
}
