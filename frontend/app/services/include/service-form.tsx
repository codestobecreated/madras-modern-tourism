"use client";

import { useState } from "react";
import { sendEnquiry, serviceCategory } from "../../lib/enquiry";
import Link from "next/link";
import { StepTitle, Stepper } from "../../book-now/include/book-now-form";
import { findService, type ServiceField } from "../../home/include/services";
import { btnBlue, btnMotion, cx } from "../../home/include/ui";

type Values = Record<string, string>;
type Errors = Record<string, string | undefined>;

const card = "p-[28px] rounded-[20px] bg-white [border:1px_solid_var(--color-line)] [box-shadow:0_14px_40px_rgba(16,26,44,0.06)] max767:p-[18px]";
const label = "block mb-[8px] text-navy text-[14px] font-semibold";
const input = "w-full h-[50px] px-[16px] rounded-[10px] border border-solid bg-soft text-[15px] text-navy outline-none [transition:border-color_0.2s_ease,background_0.2s_ease] focus:bg-white focus:border-blue";
const errText = "mt-[6px] text-[13px] text-[#e8484f]";
const today = () => new Date().toISOString().slice(0, 10);

// Every service form ends with the same contact step.
const contactStep = {
  title: "Your contact details",
  text: "Our team will reach you on these.",
  fields: [
    { name: "name", label: "Full name", type: "text", required: true },
    { name: "phone", label: "Phone / WhatsApp", type: "text", required: true, placeholder: "+91" },
    { name: "email", label: "Email", type: "text", required: true },
    { name: "notes", label: "Anything else we should know?", type: "textarea", full: true },
  ] as ServiceField[],
};

function initial(fields: ServiceField[]): Values {
  return Object.fromEntries(fields.map((f) => [f.name, f.type === "number" ? String(f.min ?? 1) : ""]));
}

function validate(fields: ServiceField[], v: Values): Errors {
  const e: Errors = {};
  for (const f of fields) {
    const val = (v[f.name] ?? "").trim();
    if (f.required && !val) e[f.name] = f.type === "chips" || f.type === "select" ? "Please choose an option." : `Please enter ${f.label.toLowerCase()}.`;
    else if (f.type === "date" && val && f.after && v[f.after] && val <= v[f.after]) e[f.name] = "This date must be after the earlier date.";
  }
  if (v.phone && v.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a phone number with at least 10 digits.";
  if (v.email && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  return e;
}

/**
 * Enquiry form for one service, built from that service's field list plus a shared contact step.
 * Submitting shows a confirmation with a reference only — nothing is sent anywhere yet.
 */
export default function ServiceForm({ slug }: { slug: string }) {
  const service = findService(slug)!;
  const steps = [...service.form, contactStep];
  const fields = steps.flatMap((s) => s.fields);

  const [v, setV] = useState<Values>(() => initial(fields));
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState<string | null>(null);

  const set = (k: string, val: string) => {
    setV((prev) => ({ ...prev, [k]: val }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };
  const id = (name: string) => `${slug}-${name}`;
  const fieldClass = (k: string) => cx(input, errors[k] ? "border-[#e8484f]" : "border-line");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(fields, v);
    setErrors(found);
    const first = fields.find((f) => found[f.name]);
    if (first) {
      document.getElementById(id(first.name))?.focus();
      document.getElementById(id(first.name))?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (serviceCategory[slug]) sendEnquiry(serviceCategory[slug], { service: service.title, ...v });
    setReference(`MMT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
    document.getElementById("service-form")?.scrollIntoView({ behavior: "smooth" });
  };

  if (reference) {
    return (
      <div className={cx(card, "text-center py-[46px]")}>
        <span className="inline-flex items-center justify-center w-[80px] h-[80px] rounded-[50%] bg-[#e6f6ec] text-[#2a9d5c] text-[36px]">
          <i className="fa-solid fa-check" />
        </span>
        <h2 className="mt-[20px] text-[28px] leading-[1.25]">Request received!</h2>
        <p className="mt-[10px] text-[16px]">
          Thanks, {v.name.trim().split(" ")[0]}. Our {service.title.toLowerCase()} team will contact you on <strong className="text-navy">{v.phone}</strong> shortly.
        </p>
        <p className="mt-[18px] inline-block px-[20px] py-[8px] rounded-[30px] bg-soft text-navy text-[15px]">
          Request reference: <strong>{reference}</strong>
        </p>
        <div className="mt-[28px] flex flex-wrap justify-center gap-[12px]">
          <Link href="/services" className={cx(btnBlue, btnMotion)}>Other services</Link>
          <button type="button" onClick={() => { setV(initial(fields)); setReference(null); }} className="inline-flex items-center px-[28px] rounded-[30px] border border-solid border-line bg-white text-navy font-semibold hover:text-orange">
            New request
          </button>
        </div>
      </div>
    );
  }

  const renderField = (f: ServiceField) => {
    const err = errors[f.name];
    const req = f.required ? " *" : "";
    let control: React.ReactNode;

    if (f.type === "number") {
      return (
        <div key={f.name} className={cx(f.full && "col-span-2 max767:col-span-1")}>
          <Stepper label={f.label} hint={f.required ? "Required" : "Optional"} value={Number(v[f.name]) || f.min || 1} min={f.min ?? 1} max={f.max ?? 99} onChange={(n) => set(f.name, String(n))} />
        </div>
      );
    }
    if (f.type === "chips") {
      control = (
        <div id={id(f.name)} tabIndex={-1} className="flex flex-wrap gap-[8px] outline-none" role="radiogroup" aria-label={f.label}>
          {f.options!.map((o) => {
            const on = v[f.name] === o;
            return (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set(f.name, o)}
                className={cx(
                  "inline-flex items-center h-[40px] px-[14px] rounded-[30px] border border-solid text-[14px] font-medium [transition:all_0.2s_ease]",
                  on ? "bg-blue border-blue text-white" : cx("bg-white text-navy hover:border-blue hover:text-blue", err ? "border-[#e8484f]" : "border-line")
                )}
              >
                {o}
              </button>
            );
          })}
        </div>
      );
    } else if (f.type === "select") {
      control = (
        <select id={id(f.name)} value={v[f.name]} onChange={(e) => set(f.name, e.target.value)} className={fieldClass(f.name)}>
          <option value="">Choose…</option>
          {f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    } else if (f.type === "textarea") {
      control = <textarea id={id(f.name)} rows={4} value={v[f.name]} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder} className={cx(fieldClass(f.name), "h-auto py-[12px] resize-y")} />;
    } else if (f.type === "date") {
      const min = f.after && v[f.after] ? v[f.after] : today();
      control = <input id={id(f.name)} type="date" min={min} suppressHydrationWarning value={v[f.name]} onChange={(e) => set(f.name, e.target.value)} className={fieldClass(f.name)} />;
    } else {
      const extra = f.name === "phone" ? { type: "tel", autoComplete: "tel" } : f.name === "email" ? { type: "email", autoComplete: "email" } : f.name === "name" ? { autoComplete: "name" } : {};
      control = <input id={id(f.name)} {...extra} value={v[f.name]} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder} className={fieldClass(f.name)} />;
    }

    return (
      <div key={f.name} className={cx(f.full && "col-span-2 max767:col-span-1")}>
        {f.type === "chips" ? <span className={label}>{f.label}{req}</span> : <label className={label} htmlFor={id(f.name)}>{f.label}{req}</label>}
        {control}
        {err && <p className={errText}>{err}</p>}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={submit} className="grid gap-[24px]">
      {steps.map((s, i) => (
        <section key={s.title} className={card}>
          <StepTitle n={i + 1} title={s.title} text={s.text} />
          <div className="grid grid-cols-2 gap-[18px] max767:grid-cols-1">{s.fields.map(renderField)}</div>
        </section>
      ))}
      <button type="submit" className={cx(btnBlue, btnMotion, "justify-center w-full cursor-pointer")}>
        Send request <i className="fa-solid fa-paper-plane" />
      </button>
      <p className="-mt-[10px] text-center text-[13px]">No payment needed now. Our team will call you to confirm.</p>
    </form>
  );
}
