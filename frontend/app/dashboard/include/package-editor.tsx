"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { panel, PanelError, uploadPhoto } from "./api";
import PhotoInput from "./photo-input";
import { btnDanger, btnGhost, btnPrimary, card, cx, errText, hint, input, label, textarea, toggle } from "./ui";

type Day = { day: number; title: string; points: string[] };
type Rate = { table: string; note: string; pax: number | ""; label: string; price: number | "" };
type Note = { title: string; items: string[] };
export type PackageData = {
  id?: number;
  slug?: string;
  title: string;
  destination: string;
  trip_type: string;
  location: string;
  short_text: string;
  image: string;
  days: number | "";
  nights: number | "";
  group_size: string;
  price: number | "";
  old_price: number | "" | null;
  currency: "INR" | "AED";
  badge: string;
  rating: number | "";
  reviews: number | "";
  video: string;
  overview: string;
  highlights: string[];
  includes: string[];
  excludes: string[];
  hotels: string[];
  order: number | "";
  is_published: boolean;
  show_on_tours_page: boolean;
  show_in_destination_list: boolean;
  show_in_search: boolean;
  is_featured: boolean;
  itinerary: Day[];
  rates: Rate[];
  gallery: string[];
  notes: Note[];
};
type Lookups = { destinations: { slug: string; name: string }[]; trip_types: { slug: string; name: string }[] };

export const emptyPackage: PackageData = {
  title: "", destination: "", trip_type: "", location: "", short_text: "", image: "", days: 5, nights: 4, group_size: "2+",
  price: "", old_price: "", currency: "INR", badge: "", rating: 0, reviews: 0, video: "", overview: "",
  highlights: [], includes: [], excludes: [], hotels: [], order: 0, is_published: true, show_on_tours_page: true,
  show_in_destination_list: true, show_in_search: true, is_featured: false,
  itinerary: [{ day: 1, title: "", points: [] }], rates: [], gallery: [], notes: [],
};

const ticks: { key: keyof PackageData; title: string; text: string }[] = [
  { key: "is_published", title: "Published", text: "Off hides the package everywhere." },
  { key: "show_on_tours_page", title: "Tours page", text: "Listed on the Tours page." },
  { key: "show_in_destination_list", title: "Destination List", text: "Counted on its home destination card." },
  { key: "show_in_search", title: "Hero search bar", text: "Its destination/type show in the home search." },
  { key: "is_featured", title: "Featured Tours", text: "Shown in the home Featured Tours." },
];

const toLines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);
const section = cx(card, "p-[22px] grid gap-[16px] max767:p-[16px]");
const grid2 = "grid grid-cols-2 gap-[16px] max767:grid-cols-1";
const grid3 = "grid grid-cols-3 gap-[16px] max767:grid-cols-1";

/** Lines box: one item per line (kept as text while typing so empty lines don't disappear). */
function LinesField({ id, title, value, onChange, help }: { id: string; title: string; value: string[]; onChange: (v: string[]) => void; help?: string }) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <div>
      <label className={label} htmlFor={id}>{title}</label>
      <textarea id={id} className={textarea} value={text} onChange={(e) => { setText(e.target.value); onChange(toLines(e.target.value)); }} />
      <p className={hint}>{help ?? "One per line."}</p>
    </div>
  );
}

/** Add / edit form for a tour package; every part of the package page is here. */
export default function PackageEditor({ id }: { id?: number }) {
  const router = useRouter();
  const [p, setP] = useState<PackageData | null>(id ? null : emptyPackage);
  const [look, setLook] = useState<Lookups>({ destinations: [], trip_types: [] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(() =>
    new URLSearchParams(window.location.search).get("created") ? { ok: true, text: "Package created. It shows on the website within about a minute." } : null
  );
  const [busy, setBusy] = useState(false);
  const [newDest, setNewDest] = useState({ open: false, name: "", country: "" });
  const [loadErr, setLoadErr] = useState("");

  useEffect(() => {
    panel<Lookups>("destinations/").then(setLook).catch(() => {});
    if (id) panel<PackageData>(`tours/${id}/`).then((d) => setP({ ...emptyPackage, ...d, old_price: d.old_price ?? "" })).catch((e) => setLoadErr(e instanceof PanelError ? e.message : "Could not load the package."));
  }, [id]);

  if (loadErr) return <p className="text-[#e8484f]">{loadErr}</p>;
  if (!p) return <p>Loading…</p>;

  const set = <K extends keyof PackageData>(k: K, v: PackageData[K]) => {
    setP((cur) => (cur ? { ...cur, [k]: v } : cur));
    setErrors((e) => ({ ...e, [k]: "" }));
  };
  const field = (k: keyof PackageData, title: string, opts: { type?: string; placeholder?: string; help?: string } = {}) => (
    <div>
      <label className={label} htmlFor={`f-${k}`}>{title}</label>
      <input
        id={`f-${k}`}
        type={opts.type ?? "text"}
        className={cx(input, errors[k] && "!border-[#e8484f]")}
        value={(p[k] as string | number | null) ?? ""}
        placeholder={opts.placeholder}
        onChange={(e) => set(k, (opts.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value) as never)}
      />
      {errors[k] ? <p className={errText}>{errors[k]}</p> : opts.help && <p className={hint}>{opts.help}</p>}
    </div>
  );

  const save = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const saved = await panel<PackageData>(id ? `tours/${id}/` : "tours/", { method: id ? "PUT" : "POST", body: p });
      setErrors({});
      if (!id) {
        router.replace(`/dashboard/packages/${saved.id}?created=1`);
        return;
      }
      setP({ ...emptyPackage, ...saved, old_price: saved.old_price ?? "" });
      setMessage({ ok: true, text: "Saved. The website updates within about a minute." });
    } catch (e) {
      if (e instanceof PanelError) {
        setErrors(e.fields);
        setMessage({ ok: false, text: e.message });
      } else setMessage({ ok: false, text: "Could not save." });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!id || !window.confirm(`Delete "${p.title}"? This cannot be undone. (To only hide it, switch off Published.)`)) return;
    await panel(`tours/${id}/`, { method: "DELETE" });
    router.replace("/dashboard/packages");
  };

  const addDestination = async () => {
    try {
      const d = await panel<{ slug: string; name: string }>("destinations/", { body: { name: newDest.name, country: newDest.country } });
      setLook((l) => ({ ...l, destinations: [...l.destinations, d] }));
      set("destination", d.slug);
      setNewDest({ open: false, name: "", country: "" });
    } catch (e) {
      window.alert(e instanceof PanelError ? e.message : "Could not add the destination.");
    }
  };

  const days = p.itinerary;
  const setDay = (i: number, d: Partial<Day>) => set("itinerary", days.map((x, k) => (k === i ? { ...x, ...d } : x)));
  const rates = p.rates;
  const setRate = (i: number, r: Partial<Rate>) => set("rates", rates.map((x, k) => (k === i ? { ...x, ...r } : x)));
  const notes = p.notes;
  const setNote = (i: number, n: Partial<Note>) => set("notes", notes.map((x, k) => (k === i ? { ...x, ...n } : x)));

  return (
    <div className="grid gap-[20px] pb-[90px]">
      <div className="flex flex-wrap items-center gap-[12px]">
        <Link href="/dashboard/packages" className="text-blue text-[14px] font-semibold">← All packages</Link>
        <h1 className="w-full text-navy text-[26px]">{id ? p.title || "Edit package" : "Add a package"}</h1>
        {id && p.slug && <a href={`/tours/${p.slug}`} target="_blank" rel="noopener noreferrer" className="text-[13px] text-blue">View on website ↗</a>}
      </div>

      <section className={section}>
        <h2 className="text-navy text-[18px]">Show on website</h2>
        <div className="grid grid-cols-5 gap-[12px] max1280:grid-cols-3 max767:grid-cols-1">
          {ticks.map((t) => {
            const on = Boolean(p[t.key]);
            return (
              <button key={t.key} type="button" onClick={() => set(t.key, !on as never)} className={cx("flex items-start gap-[10px] p-[12px] rounded-[12px] text-left cursor-pointer [border:1px_solid] [transition:all_0.2s]", on ? "border-blue bg-[#eef5fd]" : "border-line bg-white")}>
                <span className={toggle(on)} aria-hidden />
                <span>
                  <strong className="block text-navy text-[14px]">{t.title}</strong>
                  <span className="block text-[12px] leading-[1.4]">{t.text}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className={section}>
        <h2 className="text-navy text-[18px]">Tour card</h2>
        {field("title", "Package title *", { placeholder: "e.g. Bali Escape – 3 Nights / 4 Days" })}
        <div className={grid2}>
          <div>
            <label className={label} htmlFor="f-destination">Destination *</label>
            <select id="f-destination" className={cx(input, errors.destination && "!border-[#e8484f]")} value={p.destination} onChange={(e) => set("destination", e.target.value)}>
              <option value="">Choose…</option>
              {look.destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
            </select>
            {errors.destination && <p className={errText}>{errors.destination}</p>}
            <button type="button" onClick={() => setNewDest((n) => ({ ...n, open: !n.open }))} className="mt-[6px] p-0 [border:0] bg-transparent text-blue text-[12px] font-semibold cursor-pointer">+ Add a new destination</button>
            {newDest.open && (
              <div className="mt-[8px] grid grid-cols-[1fr_1fr_auto] gap-[8px] max767:grid-cols-1">
                <input className={input} placeholder="Name, e.g. Maldives" value={newDest.name} onChange={(e) => setNewDest((n) => ({ ...n, name: e.target.value }))} />
                <input className={input} placeholder="Country" value={newDest.country} onChange={(e) => setNewDest((n) => ({ ...n, country: e.target.value }))} />
                <button type="button" className={btnPrimary} onClick={addDestination}>Add</button>
              </div>
            )}
          </div>
          <div>
            <label className={label} htmlFor="f-trip_type">Trip type *</label>
            <select id="f-trip_type" className={cx(input, errors.trip_type && "!border-[#e8484f]")} value={p.trip_type} onChange={(e) => set("trip_type", e.target.value)}>
              <option value="">Choose…</option>
              {look.trip_types.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
            </select>
            {errors.trip_type && <p className={errText}>{errors.trip_type}</p>}
          </div>
        </div>
        <div className={grid2}>
          {field("location", "Location on the card *", { placeholder: "e.g. Bali, Indonesia" })}
          {field("badge", "Badge", { placeholder: "e.g. Best Seller", help: "Optional label on the photo." })}
        </div>
        {field("short_text", "Short description *", { help: "One or two lines for the tour card." })}
        <div>
          <span className={label}>Main photo</span>
          <PhotoInput value={p.image} onChange={(u) => set("image", u)} />
        </div>
        <div className={grid3}>
          {field("days", "Days *", { type: "number" })}
          {field("nights", "Nights *", { type: "number" })}
          {field("group_size", "Group size", { placeholder: "e.g. 2-15 or 2+" })}
        </div>
        <div className={grid3}>
          <div>
            <label className={label} htmlFor="f-currency">Currency</label>
            <select id="f-currency" className={input} value={p.currency} onChange={(e) => set("currency", e.target.value as "INR" | "AED")}>
              <option value="INR">₹ INR (India office)</option>
              <option value="AED">AED (Dubai office)</option>
            </select>
          </div>
          {field("price", "Starting price per person *", { type: "number" })}
          {field("old_price", "Old price (crossed out)", { type: "number", help: "Optional." })}
        </div>
        <div className={grid3}>
          {field("rating", "Rating (0–5)", { type: "number", help: "0 shows “New package”." })}
          {field("reviews", "Number of reviews", { type: "number" })}
          {field("order", "Order", { type: "number", help: "Lower numbers show first." })}
        </div>
      </section>

      <section className={section}>
        <h2 className="text-navy text-[18px]">Package page</h2>
        <div>
          <label className={label} htmlFor="f-overview">Overview</label>
          <textarea id="f-overview" className={textarea} value={p.overview} onChange={(e) => set("overview", e.target.value)} />
        </div>
        <div className={grid2}>
          <LinesField id="f-highlights" title="Highlights" value={p.highlights} onChange={(v) => set("highlights", v)} />
          <LinesField id="f-hotels" title="Hotel options" value={p.hotels} onChange={(v) => set("hotels", v)} />
          <LinesField id="f-includes" title="Includes" value={p.includes} onChange={(v) => set("includes", v)} />
          <LinesField id="f-excludes" title="Excludes" value={p.excludes} onChange={(v) => set("excludes", v)} />
        </div>
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <h2 className="text-navy text-[18px]">Day-by-day itinerary</h2>
          <button type="button" className={btnGhost} onClick={() => set("itinerary", [...days, { day: days.length + 1, title: "", points: [] }])}><i className="fa-solid fa-plus" /> Add day</button>
        </div>
        {days.map((d, i) => (
          <div key={i} className="grid gap-[10px] p-[14px] rounded-[12px] bg-soft">
            <div className="grid grid-cols-[90px_1fr_auto] gap-[10px] items-end max767:grid-cols-[80px_1fr]">
              <div>
                <label className={label}>Day</label>
                <input type="number" className={input} value={d.day} onChange={(e) => setDay(i, { day: Number(e.target.value) || 1 })} />
              </div>
              <div>
                <label className={label}>Title</label>
                <input className={input} value={d.title} placeholder="e.g. Arrival in Bali" onChange={(e) => setDay(i, { title: e.target.value })} />
              </div>
              <button type="button" className={cx(btnDanger, "max767:col-span-2")} onClick={() => set("itinerary", days.filter((_, k) => k !== i))}>Remove</button>
            </div>
            <LinesField key={`day-${i}-${days.length}`} id={`f-day-${i}`} title="What happens" value={d.points} onChange={(v) => setDay(i, { points: v })} help="One activity per line." />
          </div>
        ))}
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <h2 className="text-navy text-[18px]">Rates</h2>
          <button type="button" className={btnGhost} onClick={() => set("rates", [...rates, { table: rates[rates.length - 1]?.table || "Per person rate (INR)", note: rates[rates.length - 1]?.note || "", pax: "", label: "", price: "" }])}><i className="fa-solid fa-plus" /> Add rate</button>
        </div>
        <p className={hint}>Rows with the same table title form one table (for example one table per hotel). Leave empty if there is no rate table.</p>
        {rates.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[14px]">
              <thead>
                <tr className="text-left text-navy">
                  <th className="pb-[6px] pr-[8px]">Table title</th><th className="pb-[6px] pr-[8px]">Note</th><th className="pb-[6px] pr-[8px] w-[90px]">Guests</th><th className="pb-[6px] pr-[8px]">Label</th><th className="pb-[6px] pr-[8px] w-[120px]">Price</th><th />
                </tr>
              </thead>
              <tbody>
                {rates.map((r, i) => (
                  <tr key={i}>
                    <td className="pr-[8px] pb-[8px]"><input className={input} value={r.table} onChange={(e) => setRate(i, { table: e.target.value })} /></td>
                    <td className="pr-[8px] pb-[8px]"><input className={input} value={r.note} onChange={(e) => setRate(i, { note: e.target.value })} /></td>
                    <td className="pr-[8px] pb-[8px]"><input type="number" className={input} value={r.pax} onChange={(e) => setRate(i, { pax: e.target.value === "" ? "" : Number(e.target.value) })} /></td>
                    <td className="pr-[8px] pb-[8px]"><input className={input} value={r.label} placeholder="optional" onChange={(e) => setRate(i, { label: e.target.value })} /></td>
                    <td className="pr-[8px] pb-[8px]"><input type="number" className={input} value={r.price} onChange={(e) => setRate(i, { price: e.target.value === "" ? "" : Number(e.target.value) })} /></td>
                    <td className="pb-[8px]"><button type="button" aria-label="Remove rate" className="w-[38px] h-[38px] rounded-[50%] [border:0] bg-soft text-[#e8484f] cursor-pointer" onClick={() => set("rates", rates.filter((_, k) => k !== i))}><i className="fa-solid fa-xmark" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <h2 className="text-navy text-[18px]">Package photos</h2>
          <label className={cx(btnGhost, "cursor-pointer")}>
            <i className="fa-solid fa-upload" /> Add photos
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={async (e) => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              const urls: string[] = [];
              for (const f of files) {
                try { urls.push(await uploadPhoto(f)); } catch (err) { window.alert(err instanceof PanelError ? err.message : "Upload failed."); }
              }
              set("gallery", [...p.gallery, ...urls]);
            }} />
          </label>
        </div>
        {p.gallery.length === 0 && <p className="text-[14px]">No photos yet. The first photo also opens the package page.</p>}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-[12px]">
          {p.gallery.map((src, i) => (
            <div key={`${src}-${i}`} className="relative overflow-hidden rounded-[12px] bg-soft aspect-[4/3]">
              <img src={src} alt="" className="w-full h-full object-cover" />
              <button type="button" aria-label="Remove photo" onClick={() => set("gallery", p.gallery.filter((_, k) => k !== i))} className="absolute top-[6px] right-[6px] w-[30px] h-[30px] rounded-[50%] [border:0] bg-white/90 text-[#e8484f] cursor-pointer"><i className="fa-solid fa-trash" /></button>
            </div>
          ))}
        </div>
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <h2 className="text-navy text-[18px]">Info blocks</h2>
          <button type="button" className={btnGhost} onClick={() => set("notes", [...notes, { title: "", items: [] }])}><i className="fa-solid fa-plus" /> Add block</button>
        </div>
        <p className={hint}>Extra sections at the end of the package page, e.g. Child policy or Terms.</p>
        {notes.map((n, i) => (
          <div key={i} className="grid gap-[10px] p-[14px] rounded-[12px] bg-soft">
            <div className="grid grid-cols-[1fr_auto] gap-[10px] items-end">
              <div>
                <label className={label}>Title</label>
                <input className={input} value={n.title} placeholder="e.g. Child policy" onChange={(e) => setNote(i, { title: e.target.value })} />
              </div>
              <button type="button" className={btnDanger} onClick={() => set("notes", notes.filter((_, k) => k !== i))}>Remove</button>
            </div>
            <LinesField key={`note-${i}-${notes.length}`} id={`f-note-${i}`} title="Points" value={n.items} onChange={(v) => setNote(i, { items: v })} />
          </div>
        ))}
      </section>

      <div className="fixed bottom-0 left-0 right-0 z-[15] min1025:left-[250px] flex flex-wrap items-center gap-[12px] px-[28px] py-[12px] bg-white [border-top:1px_solid_var(--color-line)] [box-shadow:0_-8px_24px_rgba(16,26,44,0.06)] max767:px-[16px]">
        <button type="button" disabled={busy} onClick={save} className={btnPrimary}><i className="fa-solid fa-floppy-disk" /> {busy ? "Saving…" : id ? "Save changes" : "Create package"}</button>
        {id && <button type="button" onClick={remove} className={btnDanger}><i className="fa-solid fa-trash" /> Delete</button>}
        {message && <p className={cx("m-0 text-[14px] font-medium", message.ok ? "text-[#23864d]" : "text-[#e8484f]")}>{message.text}</p>}
      </div>
    </div>
  );
}
