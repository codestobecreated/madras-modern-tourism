"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { formatDate, panel, PanelError } from "../../include/api";
import { enquiryType } from "../../include/enquiry-groups";
import { btnGhost, btnPrimary, card, cx, input, label, statusColor, textarea } from "../../include/ui";

type Row = { id: number; reference: string; category: string; category_label: string; status: string; status_label: string; name: string; email: string; phone: string; subject: string; created: string };
type Cat = { value: string; label: string; total: number; new: number };
type List = { results: Row[]; total: number; page: number; pages: number; categories: Cat[]; statuses: { value: string; label: string }[] };
type Detail = Row & { message: string; staff_notes: string; page: string; tour: { title: string; slug: string } | null; details: Record<string, unknown> };

const pretty = (k: string) => k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const show = (v: unknown) => (Array.isArray(v) ? v.join(", ") : typeof v === "boolean" ? (v ? "Yes" : "No") : String(v ?? ""));
const digits = (p: string) => p.replace(/\D/g, "");

/** One form type's enquiries ("all" = every form): search, filter, open one to see everything the customer sent and follow it up. */
export default function EnquiryListPage() {
  const params = useParams<{ category: string }>();
  const category = params.category === "all" ? "" : params.category;
  const type = enquiryType(category);
  const [list, setList] = useState<List | null>(null);
  // links from the overview: ?status=new or ?open=<id> (the panel only renders in the browser)
  const [status, setStatus] = useState(() => new URLSearchParams(window.location.search).get("status") ?? "");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Detail | null>(null);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState("");

  const load = useCallback(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (category) p.set("category", category);
    if (status) p.set("status", status);
    if (q.trim()) p.set("q", q.trim());
    panel<List>(`enquiries/?${p}`).then(setList).catch((e) => setErr(e instanceof PanelError ? e.message : "Could not load."));
  }, [category, status, q, page]);

  useEffect(() => {
    const t = window.setTimeout(load, q ? 300 : 0);
    return () => window.clearTimeout(t);
  }, [load, q]);

  const openOne = useCallback(async (id: number) => {
    try {
      const d = await panel<Detail>(`enquiries/${id}/`);
      setSaved("");
      setOpen(d);
      setNotes(d.staff_notes);
    } catch (e) {
      window.alert(e instanceof PanelError ? e.message : "Could not open.");
    }
  }, []);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    if (!id) return;
    panel<Detail>(`enquiries/${Number(id)}/`)
      .then((d) => {
        setOpen(d);
        setNotes(d.staff_notes);
      })
      .catch(() => {});
  }, []);

  const change = async (body: { status?: string; staff_notes?: string }) => {
    if (!open) return;
    try {
      const d = await panel<Detail>(`enquiries/${open.id}/`, { method: "PATCH", body });
      setOpen(d);
      setSaved(body.staff_notes !== undefined ? "Notes saved." : `Marked as ${d.status_label}.`);
      load();
    } catch (e) {
      window.alert(e instanceof PanelError ? e.message : "Could not save.");
    }
  };

  const all = list ? { total: list.categories.reduce((n, c) => n + c.total, 0), new: list.categories.reduce((n, c) => n + c.new, 0) } : null;
  const catInfo = category ? list?.categories.find((c) => c.value === category) : all ? { label: "All enquiries", ...all } : undefined;

  return (
    <div className="grid gap-[20px]">
      <div>
        <Link href="/dashboard/enquiries" className="inline-flex items-center gap-[6px] text-[13px] font-semibold text-blue">
          <i className="fa-solid fa-arrow-left text-[11px]" /> All enquiry types
        </Link>
        <div className="mt-[10px] flex items-center gap-[14px]">
          <span className="w-[48px] h-[48px] rounded-[12px] grid place-items-center bg-[#e8f1fd] text-blue text-[20px]"><i className={type?.icon ?? "fa-solid fa-inbox"} /></span>
          <div>
            <h1 className="text-navy text-[26px] leading-[1.2]">{category ? (catInfo?.label ?? "Enquiries") : "All enquiries"}</h1>
            <p className="m-0 text-[14px]">
              {category ? type?.hint : "Every form sent from the website"}
              {catInfo && <> · {catInfo.total} total{catInfo.new > 0 && <> · <b className="text-[#d63c43]">{catInfo.new} new</b></>}</>}
            </p>
          </div>
        </div>
      </div>

      <div className={cx(card, "p-[14px] flex flex-wrap items-center gap-[10px]")}>
        <div className="relative flex-1 min-w-[220px]">
          <i className="fa-solid fa-magnifying-glass absolute left-[14px] top-1/2 -translate-y-1/2 text-[13px] text-body" />
          <input className={cx(input, "pl-[38px]")} placeholder="Search name, phone, email or reference…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <div className="flex flex-wrap gap-[6px]">
          {[{ value: "", label: "Any status" }, ...(list?.statuses ?? [])].map((s) => (
            <button key={s.value || "any"} type="button" onClick={() => { setStatus(s.value); setPage(1); }} className={cx("h-[36px] px-[14px] rounded-[20px] text-[13px] font-semibold cursor-pointer [border:1px_solid]", status === s.value ? "bg-blue border-blue text-white" : "bg-white border-line text-navy")}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {err && <p className="text-[#e8484f]">{err}</p>}
      <div className={cx(card, "overflow-hidden")}>
        {!list && !err && <p className="p-[18px]">Loading…</p>}
        {list && list.results.length === 0 && (
          <div className="p-[40px_18px] text-center">
            <i className="fa-regular fa-folder-open text-[28px] text-body" />
            <p className="mt-[8px] text-[14px]">{q || status ? "Nothing matches this search or status." : "No enquiries here yet. New ones from the website will show up here."}</p>
          </div>
        )}
        <ul>
          {list?.results.map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => openOne(e.id)} className={cx("w-full grid grid-cols-[110px_1fr_auto] items-center gap-[12px] px-[18px] py-[14px] text-left bg-white [border:0] [border-bottom:1px_solid_var(--color-line)] cursor-pointer hover:bg-soft max767:grid-cols-1 max767:gap-[4px]", open?.id === e.id && "bg-[#eef5fd]")}>
                <span className={cx("justify-self-start px-[10px] py-[2px] rounded-[20px] text-[12px] font-semibold", statusColor[e.status])}>{e.status_label}</span>
                <span className="min-w-0">
                  <strong className="block text-navy text-[15px]">{e.name || e.email || e.phone || "—"}</strong>
                  <span className="block text-[13px] truncate">{category ? "" : `${e.category_label} · `}{e.subject ? `${e.subject} · ` : ""} {e.phone || e.email}</span>
                </span>
                <span className="text-[12px] text-right max767:text-left">{e.reference}<br />{formatDate(e.created)}</span>
              </button>
            </li>
          ))}
        </ul>
        {list && list.pages > 1 && (
          <div className="flex items-center justify-between px-[18px] py-[12px]">
            <button type="button" className={btnGhost} disabled={page <= 1} onClick={() => setPage(page - 1)}>← Newer</button>
            <span className="text-[13px]">Page {list.page} of {list.pages} · {list.total} enquiries</span>
            <button type="button" className={btnGhost} disabled={page >= list.pages} onClick={() => setPage(page + 1)}>Older →</button>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-[40] flex justify-end bg-black/40" onClick={() => setOpen(null)}>
          <aside className="w-full max-w-[520px] h-full overflow-y-auto bg-white p-[24px] max767:p-[16px]" onClick={(e) => e.stopPropagation()} aria-label="Enquiry details">
            <div className="flex items-start justify-between gap-[12px]">
              <div>
                <span className="text-[12px] font-semibold text-blue">{open.reference} · {open.category_label}</span>
                <h2 className="mt-[4px] text-navy text-[22px]">{open.name || "No name given"}</h2>
                <p className="m-0 text-[13px]">{formatDate(open.created)}</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="w-[36px] h-[36px] rounded-[50%] [border:0] bg-soft text-navy cursor-pointer"><i className="fa-solid fa-xmark" /></button>
            </div>

            <div className="mt-[16px] flex flex-wrap gap-[8px]">
              {open.phone && <a href={`tel:${digits(open.phone)}`} className={btnPrimary}><i className="fa-solid fa-phone" /> Call</a>}
              {open.phone && <a href={`https://wa.me/${digits(open.phone)}`} target="_blank" rel="noopener noreferrer" className={cx(btnPrimary, "!bg-[#25d366]")}><i className="fa-brands fa-whatsapp" /> WhatsApp</a>}
              {open.email && <a href={`mailto:${open.email}`} className={btnGhost}><i className="fa-solid fa-envelope" /> Email</a>}
            </div>

            <div className="mt-[18px]">
              <span className={label}>Status</span>
              <div className="flex flex-wrap gap-[8px]">
                {list?.statuses.map((s) => (
                  <button key={s.value} type="button" onClick={() => change({ status: s.value })} className={cx("h-[34px] px-[14px] rounded-[20px] text-[13px] font-semibold cursor-pointer [border:1px_solid_transparent]", open.status === s.value ? statusColor[s.value] + " !border-current" : "bg-soft text-navy")}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <dl className="mt-[18px] grid grid-cols-[130px_1fr] gap-x-[12px] gap-y-[8px] text-[14px]">
              {[["Phone", open.phone], ["Email", open.email], ["Summary", open.subject], ["Package", open.tour?.title ?? ""], ["Sent from", open.page]]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-body">{k}</dt>
                    <dd className="m-0 text-navy break-words">{v}</dd>
                  </div>
                ))}
            </dl>
            {open.message && <p className="mt-[14px] p-[12px] rounded-[10px] bg-soft text-navy text-[14px] whitespace-pre-wrap">{open.message}</p>}

            <h3 className="mt-[20px] mb-[8px] text-navy text-[15px]">Everything the customer filled in</h3>
            <dl className="grid grid-cols-[130px_1fr] gap-x-[12px] gap-y-[6px] text-[14px]">
              {Object.entries(open.details).filter(([, v]) => show(v) !== "").map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-body">{pretty(k)}</dt>
                  <dd className="m-0 text-navy break-words">{show(v)}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-[20px]">
              <label className={label} htmlFor="e-notes">Our notes (only our team sees these)</label>
              <textarea id="e-notes" className={textarea} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Called on Monday, sending quote" />
              <div className="mt-[8px] flex items-center gap-[12px]">
                <button type="button" className={btnPrimary} onClick={() => change({ staff_notes: notes })}>Save notes</button>
                {saved && <span className="text-[13px] text-[#23864d]">{saved}</span>}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
