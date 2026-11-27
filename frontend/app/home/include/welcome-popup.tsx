"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { sendEnquiry } from "../../lib/enquiry";
import { useEffect, useRef, useState } from "react";
import { cx } from "./ui";
import { isSignedIn, nameFromEmail, register } from "./user-session";

const closedKey = "mmt-welcome-closed";
const delayMs = 1500;

const label = "block mb-[5px] text-navy text-[13px] font-semibold";
const input =
  "w-full h-[44px] px-[12px] rounded-[10px] border border-solid bg-soft text-[14px] text-navy outline-none [transition:border-color_0.2s_ease,background_0.2s_ease] focus:bg-white focus:border-blue";
const errText = "mt-[4px] text-[12px] text-[#e8484f]";

const perks = [
  { icon: "fa-solid fa-tags", text: "Member-only offers" },
  { icon: "fa-solid fa-suitcase-rolling", text: "Track your bookings" },
  { icon: "fa-solid fa-bolt", text: "Faster booking" },
];

type Form = { email: string; phone: string; password: string };
type Errors = Partial<Record<keyof Form, string>>;

const wasClosed = () => {
  try {
    return window.localStorage.getItem(closedKey) === "1";
  } catch {
    return false;
  }
};
const markClosed = () => {
  try {
    window.localStorage.setItem(closedKey, "1");
  } catch {
    // blocked storage: the popup may show again
  }
};

/**
 * Welcome popup that doubles as a quick sign-up (Gmail, phone, password). Submitting creates the account and signs
 * the visitor in. Once it is closed or submitted it never shows again in this browser, and it never shows to a
 * signed-in visitor. Accounts are demo-only (this browser) until the backend is connected.
 */
export default function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Form>({ email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wasClosed() || isSignedIn()) return;
    const id = window.setTimeout(() => setOpen(true), delayMs);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      markClosed();
      setOpen(false);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    emailRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => {
    markClosed();
    setOpen(false);
  };

  const set = (k: keyof Form, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) found.email = "Please enter a valid email address.";
    if (f.phone.replace(/\D/g, "").length < 10) found.phone = "Please enter a phone number with at least 10 digits.";
    if (f.password.length < 6) found.password = "Password must be at least 6 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;
    sendEnquiry("welcome-popup", { email: f.email.trim(), phone: f.phone.trim() });
    setBusy(true);
    await register(f.email, f.phone.trim(), f.password);
    setBusy(false);
    markClosed();
    setDone(true);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-[16px] bg-[rgba(10,16,28,0.6)] [animation:mmt-fade_0.3s_ease]" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] max-h-[calc(100vh-32px)] overflow-y-auto rounded-[22px] bg-white [box-shadow:0_30px_70px_rgba(10,16,28,0.35)] [animation:mmt-rise_0.4s_ease]"
      >
        <button type="button" onClick={close} aria-label="Close welcome message" className="absolute top-[12px] right-[12px] z-[2] inline-flex items-center justify-center w-[32px] h-[32px] rounded-[50%] [border:0] bg-white/90 text-navy cursor-pointer hover:bg-orange hover:text-white">
          <i className="fa-solid fa-xmark" />
        </button>

        {/* photo banner with the greeting */}
        <div className="relative h-[120px] overflow-hidden bg-navy">
          <img src="/images/home/tours/thailand-beach.webp" alt="" className="absolute inset-0 w-full h-full object-cover" />
          <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(1,74,158,0.95),rgba(1,74,158,0.2))]" />
          <div className="absolute left-[22px] right-[22px] bottom-[14px] text-white">
            <span className="font-grace text-orange text-[20px] leading-none">You Dream It, We Plan It</span>
            <p id="welcome-title" className="mt-[4px] text-white text-[19px] font-bold leading-[1.2]">
              {done ? `Welcome aboard, ${nameFromEmail(f.email)}!` : "Welcome to Madras Modern Tourism"}
            </p>
          </div>
        </div>

        <div className="p-[18px_22px_18px]">
          {done ? (
            <div className="py-[12px] text-center">
              <span className="inline-flex items-center justify-center w-[60px] h-[60px] rounded-[50%] bg-[#e6f6ec] text-[#2a9d5c] text-[26px]"><i className="fa-solid fa-check" /></span>
              <p className="mt-[12px] text-[15px] leading-[1.6]">Your account is ready and you are signed in as <strong className="text-navy">{f.email.trim()}</strong>.</p>
              <button type="button" onClick={() => setOpen(false)} className="mt-[16px] h-[44px] px-[28px] rounded-[30px] [border:0] bg-blue text-white font-semibold cursor-pointer hover:bg-orange">Start exploring</button>
            </div>
          ) : (
            <>
              <p className="text-[14px] leading-[1.6]">
                Holidays across India, the GCC and the world, planned by our offices in Coimbatore and Dubai. Create your free account in seconds.
              </p>
              <ul className="mt-[10px] flex flex-wrap gap-x-[14px] gap-y-[6px]">
                {perks.map((p) => (
                  <li key={p.text} className="flex items-center gap-[6px] text-navy text-[13px] font-medium">
                    <i className={cx(p.icon, "text-orange text-[12px]")} /> {p.text}
                  </li>
                ))}
              </ul>

              <form noValidate onSubmit={submit} className="mt-[14px] grid gap-[10px]">
                <div>
                  <label className={label} htmlFor="welcome-email">Gmail / Email *</label>
                  <input ref={emailRef} id="welcome-email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="you@gmail.com" className={cx(input, errors.email ? "border-[#e8484f]" : "border-line")} />
                  {errors.email && <p className={errText}>{errors.email}</p>}
                </div>
                <div>
                  <label className={label} htmlFor="welcome-phone">Phone number *</label>
                  <input id="welcome-phone" type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" placeholder="+91 98765 43210" className={cx(input, errors.phone ? "border-[#e8484f]" : "border-line")} />
                  {errors.phone && <p className={errText}>{errors.phone}</p>}
                </div>
                <div>
                  <label className={label} htmlFor="welcome-password">Password *</label>
                  <div className="relative">
                    <input id="welcome-password" type={showPassword ? "text" : "password"} value={f.password} onChange={(e) => set("password", e.target.value)} autoComplete="new-password" placeholder="At least 6 characters" className={cx(input, "pr-[44px]", errors.password ? "border-[#e8484f]" : "border-line")} />
                    <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-[6px] top-[50%] -translate-y-1/2 w-[34px] h-[34px] [border:0] bg-transparent text-body cursor-pointer hover:text-blue">
                      <i className={showPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"} />
                    </button>
                  </div>
                  {errors.password && <p className={errText}>{errors.password}</p>}
                </div>
                <button type="submit" disabled={busy} className="mt-[4px] inline-flex items-center justify-center gap-[10px] h-[46px] rounded-[30px] [border:0] bg-orange text-white text-[15px] font-bold cursor-pointer [transition:background_0.25s_ease] hover:bg-blue disabled:opacity-60">
                  {busy ? "Creating account…" : "Create account & sign in"} <i className="fa-solid fa-arrow-right" />
                </button>
              </form>

              <div className="mt-[12px] flex items-center justify-between gap-[8px] text-[13px]">
                <span>
                  Already a member?{" "}
                  <Link href="/account" onClick={close} className="font-semibold !text-blue hover:!text-orange">Sign in</Link>
                </span>
                <button type="button" onClick={close} className="p-0 [border:0] bg-transparent text-body underline cursor-pointer hover:text-orange">Maybe later</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
