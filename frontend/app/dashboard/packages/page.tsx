"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { panel, PanelError } from "../include/api";
import { btnPrimary, card, cx, input, toggle } from "../include/ui";

type Row = {
  id: number; title: string; slug: string; image: string; destination: string; duration: string; price: number; currency: string; order: number;
  is_published: boolean; show_on_tours_page: boolean; show_in_destination_list: boolean; show_in_search: boolean; is_featured: boolean;
};
type Tick = "is_published" | "show_on_tours_page" | "show_in_destination_list" | "show_in_search" | "is_featured";

const cols: { key: Tick; label: string }[] = [
  { key: "is_published", label: "Published" },
  { key: "show_on_tours_page", label: "Tours page" },
  { key: "show_in_destination_list", label: "Destination list" },
  { key: "show_in_search", label: "Search bar" },
  { key: "is_featured", label: "Featured" },
];

/** All packages with on/off switches for where each one shows on the website. */
export default function PackagesPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    panel<{ tours: Row[] }>("tours/").then((d) => setRows(d.tours)).catch((e) => setErr(e instanceof PanelError ? e.message : "Could not load."));
  }, []);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => !t || `${r.title} ${r.destination}`.toLowerCase().includes(t));
  }, [rows, q]);

  const flip = async (r: Row, key: Tick) => {
    const value = !r[key];
    setRows((list) => list?.map((x) => (x.id === r.id ? { ...x, [key]: value } : x)) ?? null);
    try {
      await panel(`tours/${r.id}/`, { method: "PATCH", body: { [key]: value } });
    } catch (e) {
      setRows((list) => list?.map((x) => (x.id === r.id ? { ...x, [key]: !value } : x)) ?? null);
      window.alert(e instanceof PanelError ? e.message : "Could not save.");
    }
  };

  return (
    <div className="grid gap-[20px]">
      <div className="flex flex-wrap items-end gap-[12px]">
        <div className="mr-auto">
          <h1 className="text-navy text-[28px]">Tour Packages</h1>
          <p className="mt-[4px] text-[14px]">Switch where each package shows, or open one to edit everything.</p>
        </div>
        <input className={cx(input, "w-[240px] max767:w-full")} placeholder="Search packages…" value={q} onChange={(e) => setQ(e.target.value)} />
        <Link href="/dashboard/packages/new" className={btnPrimary}><i className="fa-solid fa-plus" /> Add package</Link>
      </div>
      {err && <p className="text-[#e8484f]">{err}</p>}
      {!rows && !err && <p>Loading…</p>}

      <div className="grid gap-[12px]">
        {shown.map((r) => (
          <div key={r.id} className={cx(card, "flex items-center gap-[16px] p-[12px] max1024:flex-wrap", !r.is_published && "opacity-70")}>
            <Link href={`/dashboard/packages/${r.id}`} className="flex items-center gap-[14px] flex-1 min-w-[260px]">
              <img src={r.image || "/images/home/tours/tour-hiker.webp"} alt="" className="w-[84px] h-[64px] rounded-[10px] object-cover bg-soft" />
              <span className="min-w-0">
                <strong className="block text-navy text-[15px] leading-[1.35] hover:text-blue">{r.title}</strong>
                <span className="block text-[13px]">{r.destination} · {r.duration} · {r.currency === "AED" ? "AED " : "₹"}{r.price.toLocaleString("en-IN")}</span>
              </span>
            </Link>
            <div className="flex flex-wrap gap-x-[16px] gap-y-[8px]">
              {cols.map((c) => (
                <button key={c.key} type="button" onClick={() => flip(r, c.key)} className="flex flex-col items-center gap-[4px] p-0 [border:0] bg-transparent cursor-pointer" title={`${c.label}: ${r[c.key] ? "on" : "off"}`}>
                  <span className={toggle(r[c.key])} aria-hidden />
                  <span className="text-[11px] text-body">{c.label}</span>
                </button>
              ))}
            </div>
            <Link href={`/dashboard/packages/${r.id}`} className="shrink-0 text-blue text-[14px] font-semibold"><i className="fa-solid fa-pen" /> Edit</Link>
          </div>
        ))}
        {rows && shown.length === 0 && <p className="text-[14px]">No packages match “{q}”.</p>}
      </div>
    </div>
  );
}
