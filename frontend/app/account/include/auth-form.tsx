"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { btnBlue, btnMotion, cx } from "../../home/include/ui";
import { savePhoneAccount, setUser, signInWithPassword, useUser } from "../../home/include/user-session";
import { otpLength, resendSeconds, sendOtp, verifyOtp } from "./otp";

type Mode = "signin" | "register";
type Step = "details" | "otp" | "done";
type Method = "otp" | "password";

const label = "block mb-[8px] text-navy text-[14px] font-semibold";
const input =
  "w-full h-[50px] px-[16px] rounded-[10px] border border-solid bg-soft text-[15px] text-navy outline-none [transition:border-color_0.2s_ease,background_0.2s_ease] focus:bg-white focus:border-blue";
const errText = "mt-[6px] text-[13px] text-[#e8484f]";

const digits = (v: string) => v.replace(/\D/g, "");
// 10-digit Indian numbers are shown as +91 XXXXX XXXXX; anything else (e.g. a UAE number) as entered.
const prettyPhone = (p: string) => (/^\d{10}$/.test(p) ? `+91 ${p.slice(0, 5)} ${p.slice(5)}` : p);

/**
 * Sign in or register with a mobile number verified by a one-time password, or sign in with the email and
 * password of an account created in the welcome popup. Step 1 collects the details, step 2 checks the 6-digit code.
 */
export default function AuthForm() {
  const user = useUser();

  const [mode, setMode] = useState<Mode>("signin");
  const [method, setMethod] = useState<Method>("otp");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string; otp?: string; password?: string }>({});
  const [code, setCode] = useState<string[]>(Array(otpLength).fill(""));
  const [demoCode, setDemoCode] = useState("");
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (wait <= 0) return;
    const id = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(id);
  }, [wait]);

  useEffect(() => {
    if (step === "otp") boxes.current[0]?.focus();
  }, [step]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setStep("details");
    setErrors({});
  };

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const p = digits(phone);
    const found: typeof errors = {};
    if (mode === "register" && name.trim().length < 2) found.name = "Please enter your full name.";
    if (!/^[6-9]\d{9}$/.test(p)) found.phone = "Enter a valid 10-digit Indian mobile number.";
    if (mode === "register" && email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) found.email = "Please enter a valid email address.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    const { demoCode: c } = await sendOtp(p);
    setBusy(false);
    setDemoCode(c);
    setCode(Array(otpLength).fill(""));
    setWait(resendSeconds);
    setStep("otp");
  };

  const setDigit = (i: number, v: string) => {
    const d = digits(v);
    if (d.length > 1) {
      // pasted or autofilled code: spread it across the boxes
      const next = Array(otpLength).fill("").map((_, k) => d[k] ?? "");
      setCode(next);
      boxes.current[Math.min(d.length, otpLength) - 1]?.focus();
    } else {
      setCode((prev) => prev.map((x, k) => (k === i ? d : x)));
      if (d && i < otpLength - 1) boxes.current[i + 1]?.focus();
    }
    setErrors((p) => ({ ...p, otp: undefined }));
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = code.join("");
    if (entered.length < otpLength) {
      setErrors({ otp: `Please enter the ${otpLength}-digit code.` });
      return;
    }
    setBusy(true);
    const result = await verifyOtp(digits(phone), entered);
    setBusy(false);
    if (result === "wrong") return setErrors({ otp: "That code is not correct. Please check and try again." });
    if (result === "expired") return setErrors({ otp: "This code has expired. Please resend a new one." });
    const p = digits(phone);
    const details = { name: mode === "register" ? name.trim() : user?.phone === p ? user.name : "Traveller", phone: p, email: email.trim() || undefined };
    setBusy(true);
    const saved = await savePhoneAccount(details);
    setBusy(false);
    // a returning customer gets the name saved with their number
    setUser(saved && mode === "signin" ? { ...details, name: saved.name || details.name, email: details.email ?? saved.email ?? undefined } : details);
    setStep("done");
  };

  const passwordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = "Please enter a valid email address.";
    if (!password) found.password = "Please enter your password.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    const problem = await signInWithPassword(email, password);
    setBusy(false);
    if (problem) return setErrors({ password: problem });
    setStep("done");
  };

  if (user && step !== "done") {
    return (
      <div className="text-center py-[10px]">
        <span className="inline-flex items-center justify-center w-[72px] h-[72px] rounded-[50%] bg-cream text-orange text-[30px]"><i className="fa-solid fa-circle-user" /></span>
        <h2 className="mt-[16px] text-[26px]">You&apos;re signed in</h2>
        <p className="mt-[6px] text-[15px]">{user.name} · {user.email ?? prettyPhone(digits(user.phone))} <i className="fa-solid fa-circle-check text-[#2a9d5c]" title="Verified" /></p>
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
        <p className="mt-[6px] text-[15px]">{method === "password" && mode === "signin" ? `Welcome back, ${user?.name ?? "traveller"}.` : `Your number ${prettyPhone(digits(phone))} is verified.`}</p>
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

      {mode === "signin" && step === "details" && (
        <div className="mt-[18px] flex justify-center gap-[8px]" role="radiogroup" aria-label="Sign-in method">
          {([["otp", "Mobile OTP", "fa-solid fa-mobile-screen"], ["password", "Email & password", "fa-solid fa-envelope"]] as const).map(([m, text, icon]) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={method === m}
              onClick={() => { setMethod(m); setErrors({}); }}
              className={cx("inline-flex items-center gap-[8px] h-[38px] px-[14px] rounded-[30px] border border-solid text-[13px] font-semibold cursor-pointer [transition:all_0.2s_ease]", method === m ? "bg-blue border-blue text-white" : "bg-white border-line text-navy hover:border-blue hover:text-blue")}
            >
              <i className={icon} /> {text}
            </button>
          ))}
        </div>
      )}

      {mode === "signin" && method === "password" && step === "details" ? (
        <form noValidate onSubmit={passwordSignIn} className="mt-[20px] grid gap-[16px]">
          <div>
            <h2 className="text-[24px] leading-[1.3]">Welcome back</h2>
            <p className="mt-[4px] text-[14px]">Sign in with the Gmail / email and password you registered with.</p>
          </div>
          <div>
            <label className={label} htmlFor="auth-login-email">Gmail / Email *</label>
            <input id="auth-login-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }} autoComplete="email" placeholder="you@gmail.com" className={cx(input, errors.email ? "border-[#e8484f]" : "border-line")} />
            {errors.email && <p className={errText}>{errors.email}</p>}
          </div>
          <div>
            <label className={label} htmlFor="auth-login-password">Password *</label>
            <div className="relative">
              <input id="auth-login-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined })); }} autoComplete="current-password" className={cx(input, "pr-[48px]", errors.password ? "border-[#e8484f]" : "border-line")} />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-[8px] top-[50%] -translate-y-1/2 w-[36px] h-[36px] [border:0] bg-transparent text-body cursor-pointer hover:text-blue">
                <i className={showPassword ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"} />
              </button>
            </div>
            {errors.password && <p className={errText}>{errors.password}</p>}
          </div>
          <button type="submit" disabled={busy} className={cx(btnBlue, btnMotion, "justify-center w-full cursor-pointer disabled:opacity-60")}>
            {busy ? "Signing in…" : "Sign in"} <i className="fa-solid fa-arrow-right" />
          </button>
        </form>
      ) : step === "details" ? (
        <form noValidate onSubmit={send} className="mt-[24px] grid gap-[16px]">
          <div>
            <h2 className="text-[24px] leading-[1.3]">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
            <p className="mt-[4px] text-[14px]">We&apos;ll send a one-time password (OTP) to verify your mobile number.</p>
          </div>
          {mode === "register" && (
            <div>
              <label className={label} htmlFor="auth-name">Full name *</label>
              <input id="auth-name" value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }} autoComplete="name" placeholder="Your full name" className={cx(input, errors.name ? "border-[#e8484f]" : "border-line")} />
              {errors.name && <p className={errText}>{errors.name}</p>}
            </div>
          )}
          <div>
            <label className={label} htmlFor="auth-phone">Mobile number *</label>
            <div className={cx("flex items-center rounded-[10px] border border-solid bg-soft overflow-hidden focus-within:bg-white focus-within:border-blue", errors.phone ? "border-[#e8484f]" : "border-line")}>
              <span className="shrink-0 h-[50px] inline-flex items-center px-[14px] text-navy text-[15px] font-semibold [border-right:1px_solid_#e3e8ef]">+91</span>
              <input
                id="auth-phone"
                type="tel"
                inputMode="numeric"
                maxLength={11}
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setErrors((p) => ({ ...p, phone: undefined })); }}
                autoComplete="tel-national"
                placeholder="98765 43210"
                className="flex-1 min-w-0 h-[50px] px-[14px] [border:0] bg-transparent text-[16px] text-navy tracking-[0.5px] outline-none"
              />
            </div>
            {errors.phone && <p className={errText}>{errors.phone}</p>}
          </div>
          {mode === "register" && (
            <div>
              <label className={label} htmlFor="auth-email">Email (optional)</label>
              <input id="auth-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }} autoComplete="email" placeholder="you@example.com" className={cx(input, errors.email ? "border-[#e8484f]" : "border-line")} />
              {errors.email && <p className={errText}>{errors.email}</p>}
            </div>
          )}
          <button type="submit" disabled={busy} className={cx(btnBlue, btnMotion, "justify-center w-full cursor-pointer disabled:opacity-60")}>
            {busy ? "Sending…" : "Send OTP"} <i className="fa-solid fa-paper-plane" />
          </button>
          <p className="text-center text-[13px]">
            {mode === "signin" ? "New here? " : "Already have an account? "}
            <button type="button" onClick={() => switchMode(mode === "signin" ? "register" : "signin")} className="p-0 [border:0] bg-transparent text-blue font-semibold cursor-pointer hover:text-orange">
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </form>
      ) : (
        <form noValidate onSubmit={verify} className="mt-[24px] grid gap-[16px]">
          <div>
            <h2 className="text-[24px] leading-[1.3]">Verify your number</h2>
            <p className="mt-[4px] text-[14px]">
              Enter the {otpLength}-digit code sent to <strong className="text-navy">{prettyPhone(digits(phone))}</strong>{" "}
              <button type="button" onClick={() => setStep("details")} className="p-0 [border:0] bg-transparent text-blue text-[13px] font-semibold cursor-pointer hover:text-orange">Change</button>
            </p>
          </div>

          <p className="flex items-start gap-[8px] p-[10px_12px] rounded-[10px] bg-[#fff6e9] text-[13px] text-navy leading-[1.5]" role="status">
            <i className="fa-solid fa-circle-info mt-[3px] text-orange" />
            <span>Demo mode: SMS is not connected yet. Your OTP is <strong className="tracking-[2px]">{demoCode}</strong></span>
          </p>

          <div className="flex justify-between gap-[8px]" role="group" aria-label="One-time password">
            {code.map((d, i) => (
              <input
                key={i}
                ref={(el) => { boxes.current[i] = el; }}
                value={d}
                onChange={(e) => setDigit(i, e.target.value)}
                // select the digit on focus so typing replaces it instead of appending
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !code[i] && i > 0) boxes.current[i - 1]?.focus();
                }}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={otpLength}
                aria-label={`Digit ${i + 1}`}
                className={cx(
                  "w-full max-w-[56px] h-[58px] rounded-[12px] border-[2px] border-solid bg-soft text-center text-navy text-[24px] font-bold outline-none [transition:all_0.2s_ease] focus:bg-white focus:border-blue max767:h-[50px] max767:text-[20px]",
                  errors.otp ? "border-[#e8484f]" : d ? "border-blue bg-white" : "border-line"
                )}
              />
            ))}
          </div>
          {errors.otp && <p className={cx(errText, "-mt-[6px]")}>{errors.otp}</p>}

          <button type="submit" disabled={busy} className={cx(btnBlue, btnMotion, "justify-center w-full cursor-pointer disabled:opacity-60")}>
            {busy ? "Verifying…" : "Verify & continue"} <i className="fa-solid fa-shield-halved" />
          </button>
          <p className="text-center text-[13px]">
            Didn&apos;t get the code?{" "}
            {wait > 0 ? (
              <span>Resend in <strong className="text-navy">0:{String(wait).padStart(2, "0")}</strong></span>
            ) : (
              <button type="button" onClick={() => send()} className="p-0 [border:0] bg-transparent text-blue font-semibold cursor-pointer hover:text-orange">Resend OTP</button>
            )}
          </p>
        </form>
      )}
    </div>
  );
}
