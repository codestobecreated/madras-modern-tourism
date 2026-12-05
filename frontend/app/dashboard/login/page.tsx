"use client";

/* eslint-disable @next/next/no-img-element */
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getSession, panel, PanelError, saveSession, type StaffUser } from "../include/api";
import { btnPrimary, cx, errText, input, label } from "../include/ui";

function LoginForm() {
  const router = useRouter();
  const expired = useSearchParams().get("expired");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(expired ? "Your session ended. Please sign in again." : "");

  useEffect(() => {
    if (getSession()) router.replace("/dashboard");
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return setMessage("Enter your username (or email) and password.");
    setBusy(true);
    setMessage("");
    try {
      const r = await panel<{ token: string; hours: number; user: StaffUser }>("login/", { body: { username: username.trim(), password } });
      saveSession(r.token, r.user, r.hours);
      router.replace("/dashboard");
    } catch (err) {
      setMessage(err instanceof PanelError ? err.message : "Could not sign in.");
      setBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-[16px]">
      <div>
        <label className={label} htmlFor="p-user">Username or email</label>
        <input id="p-user" className={input} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus />
      </div>
      <div>
        <label className={label} htmlFor="p-pass">Password</label>
        <div className="relative">
          <input id="p-pass" type={show ? "text" : "password"} className={cx(input, "pr-[46px]")} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-[6px] top-1/2 -translate-y-1/2 w-[34px] h-[34px] [border:0] bg-transparent text-body cursor-pointer hover:text-blue">
            <i className={show ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"} />
          </button>
        </div>
      </div>
      {message && <p className={cx(errText, "m-0")} role="alert">{message}</p>}
      <button type="submit" disabled={busy} className={cx(btnPrimary, "h-[48px] w-full text-[15px]")}>
        {busy ? "Signing in…" : "Sign in"} <i className="fa-solid fa-arrow-right" />
      </button>
    </form>
  );
}

/** Staff sign-in for the client panel (the same accounts as the backend admin). */
export default function LoginPage() {
  return (
    <div className="min-h-screen grid place-items-center p-[16px] bg-[linear-gradient(135deg,#015fc9,#16243d)] font-jakarta">
      <div className="w-full max-w-[420px] p-[34px] rounded-[24px] bg-white [box-shadow:0_30px_80px_rgba(0,0,0,0.25)] max767:p-[24px]">
        <img src="/images/shared/logo.png" alt="Madras Modern Tourism" className="h-[46px] w-auto" />
        <h1 className="mt-[18px] text-navy text-[26px] leading-[1.2]">Client panel</h1>
        <p className="mt-[6px] mb-[22px] text-body text-[14px]">Manage tour packages, the special offer, the gallery and enquiries.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
