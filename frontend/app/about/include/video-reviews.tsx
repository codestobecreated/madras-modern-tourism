"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { MediaModal } from "../../home/include/tour-card-parts";
import { container, cx, pill } from "../../home/include/ui";
import { videoReviews } from "./data";

/** Where a card sits relative to the active one: 0 = centre, ±1 beside it, up to ±3 at the screen edges. */
const offsetOf = (i: number, active: number, total: number) => {
  const d = (i - active + total) % total;
  return d > total / 2 ? d - total : d;
};

// Per distance from the centre: size and fade. Spacing comes from --step (set per breakpoint on the row).
const scaleAt = [1, 0.84, 0.7, 0.58];
const fadeAt = [1, 0.7, 0.45, 0.25];

const arrow =
  "inline-flex shrink-0 items-center justify-center w-[52px] h-[52px] rounded-[50%] [border:1px_solid_rgba(255,255,255,0.25)] bg-transparent text-white cursor-pointer [transition:all_0.25s_ease] hover:bg-orange hover:border-orange max767:w-[42px] max767:h-[42px]";

/**
 * Guest stories on a dark band: a coverflow of tall cards around the active one. A video card plays in the
 * shared video popup, a photo card opens the photo; the active story's words sit below. Auto-advances until hovered.
 * 200px bottom padding: the call-to-action strip below overlaps this section by 180px.
 */
type Review = (typeof videoReviews)[number];

/** `items`: video testimonials from the backend; without it, the built-in ones. */
export default function VideoReviews({ items }: { items?: Review[] }) {
  const reviews = items ?? videoReviews;
  const count = reviews.length;
  // The reviews are shown twice so the full-width row has cards on both sides of the active one.
  const slides = [...reviews, ...reviews];
  const total = slides.length;
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const v = slides[active];
  const go = (step: number) => setActive((i) => (i + step + total) % total);

  useEffect(() => {
    if (paused || playing) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % total), 5000);
    return () => window.clearInterval(id);
  }, [paused, playing, total]);

  return (
    <section className="relative overflow-hidden bg-navy pt-[70px] pb-[200px] max1024:pt-[60px] max767:pt-[50px]">
      {/* soft colour glows behind the cards */}
      <span className="absolute left-[-120px] top-[80px] w-[380px] h-[380px] rounded-[50%] bg-blue opacity-30 blur-[120px] pointer-events-none" aria-hidden />
      <span className="absolute right-[-100px] bottom-[220px] w-[340px] h-[340px] rounded-[50%] bg-orange opacity-20 blur-[120px] pointer-events-none" aria-hidden />

      <div className={cx(container, "relative")}>
        <div className="text-center">
          <span className={cx(pill, "!bg-white/10 !text-white")}><i className="fa-solid fa-plane text-orange" />Testimonials</span>
          <h2 className="mt-[12px] text-white text-[clamp(32px,3.5vw,50px)] leading-[1.2] max767:text-[30px]">
            Hear It From Our <span className="text-orange">Happy Travellers</span>
          </h2>
          <p className="mt-[10px] mx-auto max-w-[560px] text-white/70 text-[16px] font-medium leading-[30px]">
            Real trips, real travellers. Watch and read what our guests say about travelling with us.
          </p>
        </div>
      </div>

      {/* full-width row: the cards run to both screen edges */}
      <div
        className="relative mt-[32px] h-[440px] [--step:310px] max1280:[--step:290px] max1024:h-[400px] max1024:[--step:240px] max767:h-[340px] max767:mt-[24px] max767:[--step:180px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
          {slides.map((r, i) => {
            const off = offsetOf(i, active, total);
            const dist = Math.abs(off);
            const centre = off === 0;
            return (
              <button
                key={`${r.name}-${i}`}
                type="button"
                onClick={() => (centre ? setPlaying(true) : setActive(i))}
                aria-label={centre ? `${r.video ? "Play video review" : "View photo"} from ${r.name}` : `Show review from ${r.name}`}
                tabIndex={dist > 1 ? -1 : 0}
                className={cx(
                  "group/vid absolute left-[50%] top-0 w-[280px] h-[440px] overflow-hidden rounded-[26px] [border:0] p-0 bg-[#2a3346] cursor-pointer origin-center",
                  "[transition:transform_0.6s_ease,opacity_0.6s_ease] max1024:w-[255px] max1024:h-[400px] max767:w-[215px] max767:h-[340px]",
                  dist > 3 && "pointer-events-none",
                  centre && "[box-shadow:0_30px_60px_rgba(0,0,0,0.45)]"
                )}
                style={{
                  transform: `translateX(calc(-50% + ${off} * var(--step))) scale(${scaleAt[Math.min(dist, 3)]})`,
                  opacity: dist > 3 ? 0 : fadeAt[dist],
                  zIndex: 10 - dist,
                }}
              >
                <img src={r.poster} alt="" className="absolute inset-0 w-full h-full object-cover [transition:transform_0.8s_ease] group-hover/vid:scale-[1.05]" />
                <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,16,28,0.9),rgba(10,16,28,0)_55%)]" />

                <span className="absolute top-[16px] left-[16px] right-[16px] flex items-center justify-between">
                  <span className="inline-flex items-center gap-[6px] px-[10px] py-[6px] rounded-[20px] bg-white/90 text-navy text-[12px] font-semibold leading-none">
                    <i className="fa-solid fa-location-dot text-orange" /> {r.trip}
                  </span>
                  {r.video ? (
                    <span className="inline-flex items-center gap-[5px] px-[9px] py-[6px] rounded-[20px] bg-[rgba(10,16,28,0.6)] text-white text-[12px] font-semibold leading-none"><i className="fa-solid fa-video" /> {r.duration}</span>
                  ) : (
                    <span className="inline-flex items-center gap-[5px] px-[9px] py-[6px] rounded-[20px] bg-[rgba(10,16,28,0.6)] text-white text-[12px] font-semibold leading-none"><i className="fa-solid fa-star text-orange" /> Review</span>
                  )}
                </span>

                <span className={cx("absolute left-[50%] top-[46%] -translate-x-1/2 -translate-y-1/2 [transition:opacity_0.4s_ease]", centre && r.video ? "opacity-100" : "opacity-0")}>
                  <span className="absolute inset-0 rounded-[50%] bg-white [animation:mmt-ripple-ring_2.2s_ease-out_infinite] motion-reduce:hidden" aria-hidden />
                  <span className="absolute inset-0 rounded-[50%] bg-white [animation:mmt-ripple-ring_2.2s_ease-out_1.1s_infinite] motion-reduce:hidden" aria-hidden />
                  <span className="relative inline-flex items-center justify-center w-[76px] h-[76px] rounded-[50%] bg-orange text-white text-[26px] [transition:transform_0.3s_ease] group-hover/vid:scale-[1.08] max767:w-[62px] max767:h-[62px] max767:text-[20px]">
                    <i className="fa-solid fa-play ml-[4px]" />
                  </span>
                </span>

                <span className="absolute left-[18px] right-[18px] bottom-[18px] flex items-center gap-[10px] text-left">
                  <img src={r.image} alt="" className="w-[42px] h-[42px] rounded-[50%] object-cover border-[2px] border-solid border-white" />
                  <span className="min-w-0">
                    <strong className="block text-white text-[16px] leading-[1.2]">{r.name}</strong>
                    <span className="text-white/70 text-[12px]">Verified traveller</span>
                  </span>
                </span>
              </button>
            );
          })}
      </div>

      <div className={cx(container, "relative")}>
        <div className="mt-[24px] mx-auto max-w-[760px] flex items-center gap-[24px] max767:gap-[12px]">
          <button type="button" className={arrow} aria-label="Previous video" onClick={() => go(-1)}><i className="fa-solid fa-arrow-left" /></button>
          {/* keyed so the quote fades in again when the review changes */}
          <figure key={v.name} className="flex-1 text-center [animation:mmt-rise_0.5s_ease]">
            <div className="flex justify-center gap-[4px] text-orange text-[14px]" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }, (_, k) => <i key={k} className="fa-solid fa-star" />)}
            </div>
            <blockquote className="mt-[10px] text-white text-[20px] font-medium leading-[32px] max767:text-[16px] max767:leading-[26px]">&ldquo;{v.quote}&rdquo;</blockquote>
            <figcaption className="mt-[8px] text-white/60 text-[14px]">{v.name} · {v.trip}</figcaption>
          </figure>
          <button type="button" className={arrow} aria-label="Next video" onClick={() => go(1)}><i className="fa-solid fa-arrow-right" /></button>
        </div>

        <div className="mt-[16px] flex justify-center gap-[8px]">
          {reviews.map((r, i) => (
            <button
              key={r.name}
              type="button"
              aria-label={`Show video review ${i + 1}`}
              aria-current={i === active % count || undefined}
              onClick={() => setActive(i)}
              className={cx("h-[8px] rounded-[8px] [border:0] p-0 cursor-pointer [transition:all_0.3s_ease]", i === active % count ? "w-[28px] bg-orange" : "w-[8px] bg-white/30 hover:bg-white/60")}
            />
          ))}
        </div>
      </div>

      {playing &&
        (v.video ? (
          <MediaModal title={`${v.name}, ${v.trip}`} mode="video" video={v.video} onClose={() => setPlaying(false)} />
        ) : (
          <MediaModal title={`${v.name}, ${v.trip}`} mode="gallery" images={[v.poster]} onClose={() => setPlaying(false)} />
        ))}
    </section>
  );
}
