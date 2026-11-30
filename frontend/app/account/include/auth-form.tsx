"use client";

import Link from "next/link";
import { useState } from "react";
import { btnBlue, btnMotion, cx } from "../../home/include/ui";
import { register, setUser, signInWithPassword, useUser } from "../../home/include/user-session";

type Mode = "signin" | "register";
type Step = "details" | "done";
type Errors = { name?: string; phone?: string; email?: string; password?: string };

const label = "block mb-[8px] text-navy text-[14px] font-semibold";
const input =
  "w-full h-[50px] px-[16px] rounded-[10px] border border-solid bg-soft text-[15px] text-navy outline-none [transition:border-color_0.2s_ease,background_0.2s_ease] focus:bg-white focus:border-blue";
const errText = "mt-[6px] text-[13px] text-[#e8484f]";
const validEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

/**
 * Sign in with Gmail / email and password, or register (name, email, phone, password). Accounts are the same ones
 * the welcome popup creates, stored in the backend.
 */
export default function AuthForm() {
  const user = useUser();

  const [mode, setMode] = useState<Mode>("signin");
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const switchMode = (m: Mode) => {
    setMode(m);
    setStep("details");
    setErrors({});
  };
  const clear = (field: keyof Errors) => setErrors((p) => ({ ...p, [field]: undefined }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: Errors = {};
    if (mode === "register" && name.trim().length < 2) found.name = "Please enter your full name.";
    if (!validEmail(email)) found.email = "Please enter a valid email address.";
    if (mode === "register" && phone.replace(/\D/g, "").length < 10) found.phone = "Please enter a phone number with at least 10 digits.";
    if (mode === "signin" && !password) found.password = "Please enter your password.";
    if (mode === "register" && password.length < 6) found.password = "Password must be at least 6 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    if (mode === "signin") {
      const problem = await signInWithPassword(email, password);
      setBusy(false);
      if (problem) return setErrors({ password: problem });
    } else {
      const problems = await register(email, phone.trim(), password, name.trim(), "register");
      setBusy(false);
      if (problems) return setErrors(problems);
    }
    setStep("done");
  };

  if (user && step !== "done") {
    return (
      <div className="text-center py-[10px]">
        <span className="inline-flex items-center justify-center w-[72px] h-[72px] rounded-[50%] bg-cream text-orange text-[30px]"><i className="fa-solid fa-circle-user" /></span>
        <h2 className="mt-[16px] text-[26px]">You&apos;re signed in</h2>
        <p className="mt-[6px] text-[15px]">{user.name} · {user.email ?? user.phone} <i className="fa-solid fa-circle-check text-[#2a9d5c]" title="Signed in" /></p>
        <div className="mt-[24px] flex flex-wrap justify-center gap-[12px]">
          <Link href="/tours-filter-sidebar" className={cx(btnBlue, btnMotion)}>Browse tours</Link>
          <button type="button" onClick={() => setUser(null)} className="inline-flex items-center px-[26px] rounded-[30px] border border-solid border-line bg-white text-navy font-semibold cursor-pointer hover:text-orange">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (step === "done") {
    return (
      <div className="text-center py-[10px]">
        <span className="inline-flex items-center justify-center w-[76px] h-[76px] rounded-[50%] bg-[#e6f6ec] text-[#2a9d5c] text-[34px]"><i className="fa-solid fa-check" /></span>
        <h2 className="mt-[16px] text-[26px]">{mode === "register" ? "Account created!" : "Signed in!"}</h2>
        <p className="mt-[6px] text-[15px]">{mode === "register" ? `Welcome, ${user?.name ?? name.trim()}.` : `Welcome back, ${user?.name ?? "traveller"}.`}</p>
        <div className="mt-[24px] flex flex-wrap justify-center gap-[12px]">
          <Link href="/tours-filter-sidebar" className={cx(btnBlue, btnMotion)}>Browse tours</Link>
          <Link href="/book-now" className="inline-flex items-center px-[26px] rounded-[30px] border border-solid border-line bg-white !text-navy font-semibold hover:!text-orange">Start booking</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 p-[5px] rounded-[30px] bg-soft" role="tablist" aria-label="Sign in or register">
        {(["signin", "register"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => switchMode(m)}
            className={cx("h-[44px] rounded-[30px] [border:0] text-[15px] font-semibold cursor-pointer [transition:all_0.25s_ease]", mode === m ? "bg-white text-navy [box-shadow:0_4px_12px_rgba(16,26,44,0.08)]" : "bg-transparent text-body hover:text-navy")}
          >
            {m === "signin" ? "Sign in" : "Register"}
          </button>
        ))}
      </div>

      <form noValidate onSubmit={submit} className="mt-[24px] grid gap-[16px]">
        <div>
          <h2 className="text-[24px] leading-[1.3]">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
          <p className="mt-[4px] text-[14px]">
            {mode === "signin" ? "Sign in with the Gmail / email and password you registered with." : "Register with your Gmail / email and a password."}
          </p>
        </div>
        {mode === "register" && (
          <div>
            <label className={label} htmlFor="auth-name">Full name *</label>
            <input id="auth-name" value={name} onChange={(e) => { setName(e.target.value); clear("name"); }} autoComplete="name" placeholder="Your full name" className={cx(input, errors.name ? "border-[#e8484f]" : "border-line")} />
            {errors.name && <p className={errText}>{errors.name}</p>}
          </div>
        )}
        <div>
          <label className={label} htmlFor="auth-email">Gmail / Email *</label>
          <input id="auth-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); clear("email"); }} autoComplete="email" placeholder="you@gmail.com" className={cx(input, errors.email ? "border-[#e8484f]" : "border-line")} />
          {errors.email && <p className={errText}>{errors.email}</p>}
        </div>
        {mode === "register" && (
          <div>
            <label className={label} htmlFor="auth-phone">Phone number *</label>
            <input id="auth-phone" type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); clear("phone"); }} autoComplete="tel" placeholder="+91 98765 43210" className={cx(input, errors.phone ? "border-[#e8484f]" : "border-line")} />
            {errors.phone && <p className={errText}>{errors.phone}</p>}
          </div>
        )}
        <div>
          <label className={label} htmlFor="auth-password">Password *</label>
          <div className="relative">
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => { setPassword(e.target.value); clear("password"); }}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder={mode === "register" ? "At least 6 characters" : undefined}
              className={cx(input, "pr-[48px]", errors.password ? "border-[#e8484f]" : "border-line")}
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-[8px] top-[50%] -translate-y-1/2 w-[36px] h-[36px] [border:0] bg-transparent text-body cursor-pointer hover:text-blue">
              <i className={showPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"} />
            </button>
          </div>
          {errors.password && <p className={errText}>{errors.password}</p>}
        </div>
        <button type="submit" disabled={busy} className={cx(btnBlue, btnMotion, "justify-center w-full cursor-pointer disabled:opacity-60")}>
          {mode === "signin" ? (busy ? "Signing in…" : "Sign in") : busy ? "Creating account…" : "Create account"} <i className="fa-solid fa-arrow-right" />
        </button>
        <p className="text-center text-[13px]">
          {mode === "signin" ? "New here? " : "Already have an account? "}
          <button type="button" onClick={() => switchMode(mode === "signin" ? "register" : "signin")} className="p-0 [border:0] bg-transparent text-blue font-semibold cursor-pointer hover:text-orange">
            {mode === "signin" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </form>
    </div>
  );
}
