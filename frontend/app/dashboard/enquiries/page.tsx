"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { panel, PanelError } from "../include/api";
import { enquiryGroups } from "../include/enquiry-groups";
import { card, cx } from "../include/ui";

type Cat = { value: string; label: string; total: number; new: number };

/** Enquiries home: one card per form type, grouped, each opening its own list. */
export default function EnquiriesHome() {
  const [cats, setCats] = useState<Cat[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    panel<{ categories: Cat[] }>("enquiries/?page=1")
      .then((d) => setCats(d.categories))
      .catch((e) => setErr(e instanceof PanelError ? e.message : "Could not load."));
  }, []);

  const count = (v: string) => cats?.find((c) => c.value === v);
  const total = cats?.reduce((n, c) => n + c.total, 0) ?? 0;
  const fresh = cats?.reduce((n, c) => n + c.new, 0) ?? 0;

  return (
    <div className="grid gap-[28px]">
      <div className="flex flex-wrap items-end justify-between gap-[16px]">
        <div>
          <h1 className="text-navy text-[28px]">Enquiries</h1>
          <p className="mt-[4px] text-[14px]">Pick a form type to see its enquiries. Red numbers are new ones nobody has handled yet.</p>
        </div>
        <Link href="/dashboard/enquiries/all" className={cx(card, "flex items-center gap-[14px] px-[18px] py-[12px] hover:[border-color:var(--color-blue)]")}>
          <span className="w-[40px] h-[40px] rounded-[10px] grid place-items-center bg-navy text-white"><i className="fa-solid fa-inbox" /></span>
          <span>
            <strong className="block text-navy text-[15px]">All enquiries</strong>
            <span className="text-[13px]">{total} total{fresh > 0 && <> · <b className="text-[#d63c43]">{fresh} new</b></>}</span>
          </span>
          <i className="fa-solid fa-chevron-right text-[12px] text-body" />
        </Link>
      </div>

      {err && <p className="text-[#e8484f]">{err}</p>}

      {enquiryGroups.map((g) => (
        <section key={g.title}>
          <div className="mb-[12px]">
            <h2 className="text-navy text-[18px]">{g.title}</h2>
            <p className="m-0 text-[13px]">{g.note}</p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-[14px]">
            {g.types.map((t) => {
              const c = count(t.value);
              return (
                <Link
                  key={t.value}
                  href={`/dashboard/enquiries/${t.value}`}
                  className={cx(card, "relative flex flex-col gap-[10px] p-[18px] [transition:transform_0.2s,box-shadow_0.2s] hover:[transform:translateY(-3px)] hover:shadow-[0_10px_24px_rgba(22,36,61,0.08)]")}
                >
                  {c && c.new > 0 && (
                    <span className="absolute top-[14px] right-[14px] px-[9px] h-[22px] leading-[22px] rounded-[11px] bg-[#e8484f] text-white text-[12px] font-semibold">{c.new} new</span>
                  )}
                  <span className={cx("w-[44px] h-[44px] rounded-[12px] grid place-items-center text-[18px]", g.tone)}><i className={t.icon} /></span>
                  <span>
                    <strong className="block text-navy text-[16px]">{c?.label ?? t.value}</strong>
                    <span className="block text-[13px]">{t.hint}</span>
                  </span>
                  <span className="mt-auto flex items-center justify-between text-[13px] text-navy font-semibold">
                    {cats ? `${c?.total ?? 0} enquir${c?.total === 1 ? "y" : "ies"}` : "…"}
                    <span className="text-blue">Open <i className="fa-solid fa-arrow-right text-[11px]" /></span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
