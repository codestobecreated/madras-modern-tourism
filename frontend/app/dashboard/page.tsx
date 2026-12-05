"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDate, panel, PanelError } from "./include/api";
import { card, cx, statusColor } from "./include/ui";

type Row = { id: number; reference: string; category_label: string; status: string; status_label: string; name: string; subject: string; created: string };
type Overview = { packages: number; packages_live: number; featured: number; gallery: number; enquiries_new: number; enquiries_total: number; latest: Row[] };

/** Panel home: totals and the newest enquiries. */
export default function OverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    panel<Overview>("overview/").then(setData).catch((e) => setErr(e instanceof PanelError ? e.message : "Could not load."));
  }, []);

  const tiles = data
    ? [
        { label: "New enquiries", value: data.enquiries_new, sub: `${data.enquiries_total} in total`, icon: "fa-solid fa-inbox", href: "/dashboard/enquiries/all?status=new", tone: "bg-[#fde8e9] text-[#d63c43]" },
        { label: "Tour packages", value: data.packages_live, sub: `${data.packages} in total, ${data.featured} featured`, icon: "fa-solid fa-suitcase-rolling", href: "/dashboard/packages", tone: "bg-[#e6f0fb] text-blue" },
        { label: "Gallery photos", value: data.gallery, sub: "shown on the website", icon: "fa-solid fa-images", href: "/dashboard/gallery", tone: "bg-[#fff1e0] text-orange" },
      ]
    : [];

  return (
    <div className="grid gap-[24px]">
      <div>
        <h1 className="text-navy text-[28px]">Welcome</h1>
        <p className="mt-[4px] text-[15px]">Changes you save here show on the website within about a minute.</p>
      </div>
      {err && <p className="text-[#e8484f]">{err}</p>}
      <div className="grid grid-cols-3 gap-[18px] max1024:grid-cols-1">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className={cx(card, "flex items-center gap-[16px] p-[22px] hover:[border-color:var(--color-blue)]")}>
            <span className={cx("inline-flex items-center justify-center w-[54px] h-[54px] rounded-[14px] text-[22px]", t.tone)}><i className={t.icon} /></span>
            <span>
              <strong className="block text-navy text-[28px] leading-none">{t.value}</strong>
              <span className="block mt-[6px] text-navy text-[14px] font-semibold">{t.label}</span>
              <span className="block text-[12px]">{t.sub}</span>
            </span>
          </Link>
        ))}
      </div>
      <div className={cx(card, "p-[22px]")}>
        <div className="flex items-center justify-between mb-[12px]">
          <h2 className="text-navy text-[18px]">Latest enquiries</h2>
          <Link href="/dashboard/enquiries" className="text-blue text-[14px] font-semibold">See all →</Link>
        </div>
        {data && data.latest.length === 0 && <p className="text-[14px]">No enquiries yet.</p>}
        <ul className="grid">
          {data?.latest.map((e) => (
            <li key={e.id}>
              <Link href={`/dashboard/enquiries/all?open=${e.id}`} className="flex flex-wrap items-center gap-x-[14px] gap-y-[4px] py-[12px] [border-top:1px_solid_var(--color-line)] hover:bg-soft px-[6px] rounded-[8px]">
                <span className={cx("px-[10px] py-[2px] rounded-[20px] text-[12px] font-semibold", statusColor[e.status])}>{e.status_label}</span>
                <strong className="text-navy text-[15px]">{e.name || "—"}</strong>
                <span className="text-[13px]">{e.category_label}{e.subject ? ` · ${e.subject}` : ""}</span>
                <span className="ml-auto text-[12px]">{formatDate(e.created)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
