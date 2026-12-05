"use client";

// Client panel helpers: the staff sign-in kept in this browser, and calls to the backend's /api/panel/ endpoints.

import { apiUrl } from "../../lib/base-url";

export type StaffUser = { name: string; username: string; email: string };
type Session = { token: string; user: StaffUser; expires: number };

const KEY = "mmt-panel-session";

/** Raw stored session (a string, so React can compare snapshots); "" when there is none. */
export function sessionSnapshot() {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function getSession(): Session | null {
  try {
    const s = JSON.parse(window.localStorage.getItem(KEY) || "null") as Session | null;
    if (!s || s.expires < Date.now()) return null;
    return s;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: StaffUser, hours: number) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ token, user, expires: Date.now() + hours * 3600_000 }));
  } catch {
    // storage blocked: the panel will ask to sign in again
  }
}

export function clearSession() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // nothing stored
  }
}

/** Error from the panel API: `message` for a banner, `fields` for messages under form fields. */
export class PanelError extends Error {
  constructor(message: string, public status: number, public fields: Record<string, string> = {}) {
    super(message);
  }
}

/** Calls /api/panel/<path>; an expired sign-in sends the user back to the sign-in page. */
export async function panel<T>(path: string, options: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const session = getSession();
  const headers: Record<string, string> = {};
  if (session) headers.Authorization = `Bearer ${session.token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(apiUrl(`panel/${path}`), {
      method: options.method ?? (options.body !== undefined || options.form ? "POST" : "GET"),
      headers,
      body: options.form ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
      cache: "no-store",
    });
  } catch {
    throw new PanelError("Cannot reach the server. Check your internet connection and try again.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login/") {
    clearSession();
    window.location.href = "/dashboard/login?expired=1";
  }
  if (!res.ok) throw new PanelError(data.message || "Something went wrong. Please try again.", res.status, data.errors || {});
  return data as T;
}

/** Uploads a photo and returns its URL. */
export async function uploadPhoto(file: File) {
  const form = new FormData();
  form.append("file", file);
  return (await panel<{ url: string }>("upload/", { form })).url;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
