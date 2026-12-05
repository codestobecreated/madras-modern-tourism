"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useState } from "react";
import { panel, PanelError, uploadPhoto } from "../include/api";
import { btnPrimary, card, cx, input, toggle } from "../include/ui";

type Photo = { id: number; src: string; caption: string; destination: string; is_active: boolean; order: number };
type Dest = { slug: string; name: string };

/** Gallery page photos: upload, caption, filter tab (destination or Happy Guests), show/hide, delete. */
export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [dests, setDests] = useState<Dest[]>([]);
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [uploadDest, setUploadDest] = useState("");

  useEffect(() => {
    panel<{ photos: Photo[] }>("gallery/").then((d) => setPhotos(d.photos)).catch((e) => setErr(e instanceof PanelError ? e.message : "Could not load."));
    panel<{ destinations: Dest[] }>("destinations/").then((d) => setDests(d.destinations)).catch(() => {});
  }, []);

  const shown = useMemo(
    () => (photos ?? []).filter((p) => filter === "all" || (filter === "guests" ? !p.destination : p.destination === filter)),
    [photos, filter]
  );

  const update = async (p: Photo, change: Partial<Photo>) => {
    setPhotos((list) => list?.map((x) => (x.id === p.id ? { ...x, ...change } : x)) ?? null);
    try {
      await panel(`gallery/${p.id}/`, { method: "PATCH", body: change });
    } catch (e) {
      setPhotos((list) => list?.map((x) => (x.id === p.id ? p : x)) ?? null);
      window.alert(e instanceof PanelError ? e.message : "Could not save.");
    }
  };

  const remove = async (p: Photo) => {
    if (!window.confirm("Delete this photo from the gallery?")) return;
    await panel(`gallery/${p.id}/`, { method: "DELETE" });
    setPhotos((list) => list?.filter((x) => x.id !== p.id) ?? null);
  };

  const add = async (files: File[]) => {
    for (const [i, f] of files.entries()) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const src = await uploadPhoto(f);
        const p = await panel<Photo>("gallery/", { body: { src, destination: uploadDest, caption: "" } });
        setPhotos((list) => [p, ...(list ?? [])]);
      } catch (e) {
        window.alert(e instanceof PanelError ? e.message : "Upload failed.");
      }
    }
    setBusy("");
  };

  const destName = (slug: string) => dests.find((d) => d.slug === slug)?.name ?? slug;
  const tabs = [{ slug: "all", name: "All" }, { slug: "guests", name: "Happy Guests" }, ...dests.filter((d) => photos?.some((p) => p.destination === d.slug))];

  return (
    <div className="grid gap-[20px]">
      <div>
        <h1 className="text-navy text-[28px]">Gallery</h1>
        <p className="mt-[4px] text-[14px]">Photos on the website&apos;s Gallery page. New photos show first.</p>
      </div>

      <div className={cx(card, "p-[18px] flex flex-wrap items-center gap-[12px]")}>
        <strong className="text-navy text-[15px]">Add photos</strong>
        <select className={cx(input, "w-[220px] max767:w-full")} value={uploadDest} onChange={(e) => setUploadDest(e.target.value)}>
          <option value="">Happy Guests</option>
          {dests.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
        </select>
        <label className={cx(btnPrimary, "cursor-pointer", busy && "opacity-60 pointer-events-none")}>
          <i className="fa-solid fa-upload" /> {busy || "Choose photos"}
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; add(f); }} />
        </label>
        <span className="text-[12px]">JPG, PNG or WEBP, up to 8 MB each.</span>
      </div>

      <div className="flex flex-wrap gap-[8px]">
        {tabs.map((t) => {
          const count = t.slug === "all" ? photos?.length : photos?.filter((p) => (t.slug === "guests" ? !p.destination : p.destination === t.slug)).length;
          return (
            <button key={t.slug} type="button" onClick={() => setFilter(t.slug)} className={cx("h-[36px] px-[14px] rounded-[20px] text-[13px] font-semibold cursor-pointer [border:1px_solid]", filter === t.slug ? "bg-blue border-blue text-white" : "bg-white border-line text-navy")}>
              {t.name} <span className="opacity-70">{count ?? 0}</span>
            </button>
          );
        })}
      </div>

      {err && <p className="text-[#e8484f]">{err}</p>}
      {!photos && !err && <p>Loading…</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-[16px]">
        {shown.map((p) => (
          <div key={p.id} className={cx(card, "overflow-hidden", !p.is_active && "opacity-60")}>
            <div className="relative aspect-[4/3] bg-soft">
              <img src={p.src} alt={p.caption} className="w-full h-full object-cover" loading="lazy" />
              <button type="button" aria-label="Delete photo" onClick={() => remove(p)} className="absolute top-[8px] right-[8px] w-[32px] h-[32px] rounded-[50%] [border:0] bg-white/90 text-[#e8484f] cursor-pointer"><i className="fa-solid fa-trash" /></button>
              {!p.is_active && <span className="absolute left-[8px] top-[8px] px-[8px] py-[2px] rounded-[20px] bg-navy text-white text-[11px]">Hidden</span>}
            </div>
            <div className="grid gap-[8px] p-[12px]">
              <input className={cx(input, "h-[38px] text-[13px]")} placeholder="Caption" defaultValue={p.caption} onBlur={(e) => e.target.value !== p.caption && update(p, { caption: e.target.value })} />
              <select className={cx(input, "h-[38px] text-[13px]")} value={p.destination} onChange={(e) => update(p, { destination: e.target.value })}>
                <option value="">Happy Guests</option>
                {dests.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
              </select>
              <button type="button" onClick={() => update(p, { is_active: !p.is_active })} className="flex items-center gap-[10px] p-0 [border:0] bg-transparent text-[13px] text-navy cursor-pointer">
                <span className={toggle(p.is_active)} aria-hidden /> Show on website
              </button>
              {p.destination && <span className="text-[11px]">Tab: {destName(p.destination)}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
