"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { panel, PanelError } from "../include/api";
import { btnPrimary, card, cx, errText, input, label, textarea, toggle } from "../include/ui";

type Offer = { tag: string; title: string; text: string; show_badge: boolean };

/** The home page's blue "Special offer for you" section, with a live preview. */
export default function OfferPage() {
  const [o, setO] = useState<Offer | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    panel<Offer>("offer/").then(setO).catch((e) => setMsg({ ok: false, text: e instanceof PanelError ? e.message : "Could not load." }));
  }, []);

  if (!o) return <p>{msg?.text ?? "Loading…"}</p>;
  const set = (k: keyof Offer, v: string | boolean) => {
    setO({ ...o, [k]: v });
    setErrors((e) => ({ ...e, [k]: "" }));
    setMsg(null);
  };

  const save = async () => {
    setBusy(true);
    try {
      setO(await panel<Offer>("offer/", { method: "PUT", body: o }));
      setMsg({ ok: true, text: "Saved. The home page updates within about a minute." });
    } catch (e) {
      if (e instanceof PanelError) setErrors(e.fields);
      setMsg({ ok: false, text: e instanceof PanelError ? e.message : "Could not save." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-[20px]">
      <div>
        <h1 className="text-navy text-[28px]">Special Offer</h1>
        <p className="mt-[4px] text-[14px]">The blue offer section on the home page.</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[20px] max1280:grid-cols-1">
        <div className={cx(card, "p-[22px] grid gap-[16px]")}>
          <div>
            <label className={label} htmlFor="o-tag">Small orange heading</label>
            <input id="o-tag" className={input} value={o.tag} onChange={(e) => set("tag", e.target.value)} />
            {errors.tag && <p className={errText}>{errors.tag}</p>}
          </div>
          <div>
            <label className={label} htmlFor="o-title">Title</label>
            <input id="o-title" className={input} value={o.title} onChange={(e) => set("title", e.target.value)} />
            {errors.title && <p className={errText}>{errors.title}</p>}
          </div>
          <div>
            <label className={label} htmlFor="o-text">Paragraph</label>
            <textarea id="o-text" className={textarea} value={o.text} onChange={(e) => set("text", e.target.value)} />
            {errors.text && <p className={errText}>{errors.text}</p>}
          </div>
          <button type="button" onClick={() => set("show_badge", !o.show_badge)} className="flex items-center gap-[12px] p-[12px] rounded-[12px] bg-soft [border:0] text-left cursor-pointer">
            <span className={toggle(o.show_badge)} aria-hidden />
            <span>
              <strong className="block text-navy text-[14px]">Show 50% discount image</strong>
              <span className="block text-[12px]">The round yellow badge beside the traveller.</span>
            </span>
          </button>
          <div className="flex flex-wrap items-center gap-[12px]">
            <button type="button" disabled={busy} onClick={save} className={btnPrimary}><i className="fa-solid fa-floppy-disk" /> {busy ? "Saving…" : "Save"}</button>
            {msg && <p className={cx("m-0 text-[14px]", msg.ok ? "text-[#23864d]" : "text-[#e8484f]")}>{msg.text}</p>}
          </div>
        </div>

        <div className="relative overflow-hidden min-h-[320px] p-[30px] rounded-[18px] bg-blue">
          <img src="/images/home/offer/offer-bg.webp" alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
          <div className="relative max-w-[340px]">
            <span className="font-grace text-orange text-[24px] uppercase">{o.tag}</span>
            <h2 className="mt-[6px] text-white text-[28px] leading-[1.2]">{o.title}</h2>
            <p className="mt-[8px] text-white/90 text-[14px] leading-[1.7]">{o.text}</p>
            <span className="inline-block mt-[14px] px-[22px] py-[12px] rounded-[30px] bg-white text-navy text-[14px] font-bold">Start Booking</span>
          </div>
          {o.show_badge && <img src="/images/home/offer/offer-discount.webp" alt="50% discount" className="absolute right-[20px] top-[20px] w-[110px]" />}
          <span className="absolute left-[12px] bottom-[10px] px-[10px] py-[2px] rounded-[20px] bg-black/30 text-white text-[11px]">Preview</span>
        </div>
      </div>
    </div>
  );
}
