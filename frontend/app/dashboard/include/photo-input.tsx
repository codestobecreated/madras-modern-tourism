"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { PanelError, uploadPhoto } from "./api";
import { btnGhost, cx, errText, input } from "./ui";

/** A photo: preview, an Upload button, and (optional) a box to paste a link to a photo already on the website. */
export default function PhotoInput({ value, onChange, height = 150 }: { value: string; onChange: (url: string) => void; height?: number }) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [showLink, setShowLink] = useState(false);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setErr("");
    try {
      onChange(await uploadPhoto(f));
    } catch (e) {
      setErr(e instanceof PanelError ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-[14px]">
        <div className="grid place-items-center overflow-hidden rounded-[12px] bg-soft [border:1px_dashed_#cfd6e1]" style={{ width: height * 1.4, height }}>
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : <i className="fa-regular fa-image text-[28px] text-[#b6c0cf]" />}
        </div>
        <div className="grid gap-[8px]">
          <button type="button" disabled={busy} onClick={() => file.current?.click()} className={btnGhost}>
            <i className="fa-solid fa-upload" /> {busy ? "Uploading…" : value ? "Change photo" : "Upload photo"}
          </button>
          <button type="button" onClick={() => setShowLink((v) => !v)} className="p-0 [border:0] bg-transparent text-blue text-[12px] font-semibold cursor-pointer text-left">
            {showLink ? "Hide link" : "or use a photo link"}
          </button>
        </div>
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {showLink && <input className={cx(input, "mt-[10px]")} value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/... or https://..." />}
      {err && <p className={errText}>{err}</p>}
    </div>
  );
}
