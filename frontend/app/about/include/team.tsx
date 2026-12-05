"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { contact, socials as links, whatsappLink } from "../../home/include/data";
import { container, cx, Heading } from "../../home/include/ui";
import { team } from "./data";

// The company's own channels (team members have no personal profiles listed).
const socials = [
  { icon: "fa-brands fa-whatsapp", label: "WhatsApp", href: whatsappLink(contact.phone) },
  { icon: "fa-brands fa-instagram", label: "Instagram", href: links.instagram },
];

/** Slanted-top shapes from the reference theme, applied as CSS masks (written out in full so Tailwind sees them). */
const maskFit = "[mask-size:100%] [-webkit-mask-size:100%] [mask-repeat:no-repeat] [-webkit-mask-repeat:no-repeat]";
const boxMask = `[mask-image:url(/images/about/guides/mask-box.png)] [-webkit-mask-image:url(/images/about/guides/mask-box.png)] ${maskFit}`;
const accentMask = `[mask-image:url(/images/about/guides/mask-accent.png)] [-webkit-mask-image:url(/images/about/guides/mask-accent.png)] ${maskFit}`;

const SLIDE_MS = 3000;
/** Cards in view: 3 on desktop, 2 on tablets, 1 on phones (same breakpoints as the CSS below). */
const perView = () => (window.innerWidth <= 767 ? 1 : window.innerWidth <= 1024 ? 2 : 3);

/*
 * The row shows exactly --n whole cards; --w is one card's width. The list is rendered twice so the slider can run
 * forward forever: after the last card it jumps back to the start without animation.
 */
const viewport = "overflow-hidden pt-[14px] [container-type:inline-size] [--n:3] [--gap:30px] max1024:[--n:2] max767:[--n:1]";
const card = "group/guide relative flex-[0_0_var(--w)] [--w:calc((100cqw_-_(var(--n)_-_1)_*_var(--gap))_/_var(--n))] mb-[30px]";

/**
 * Team cards in the original guide-card design, as an auto slider: the card in the middle (the first on phones)
 * takes the hover look and pops up slightly; hovering pauses the slider.
 */
export default function Team() {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [n, setN] = useState(3);

  useEffect(() => {
    const update = () => setN(perView());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setAnimate(true);
      setIndex((i) => i + 1);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  // after sliding past the last member, jump back to the same view at the start (no visible jump)
  const onSlid = () => {
    if (index >= team.length) {
      setAnimate(false);
      setIndex(index - team.length);
    }
  };

  const slides = [...team, ...team];
  const active = index + (n === 3 ? 1 : 0);

  return (
    <section className="overflow-hidden pt-[60px] pb-0 max767:pt-[50px]">
      <div className={container}>
        <Heading tag="Our Team" title="Meet the People Who Plan Your Trips" center className="mb-[30px]" />
        <div className={viewport} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <div
            className={cx("flex gap-[var(--gap)]", animate && "[transition:transform_0.7s_ease]")}
            style={{ transform: `translateX(calc(-${index} * (var(--w) + var(--gap))))`, ["--w" as string]: "calc((100cqw - (var(--n) - 1) * var(--gap)) / var(--n))" }}
            onTransitionEnd={(e) => e.target === e.currentTarget && onSlid()}
          >
            {slides.map((g, i) => {
              const on = i === active;
              return (
                <article
                  key={`${g.name}-${i}`}
                  aria-hidden={i < index || i >= index + n ? true : undefined}
                  // pop: lift + slight zoom; on phones/tablets the active card touches the edge, so it only lifts
                  className={cx(card, "[transition:transform_0.5s_ease]", on && (n === 3 ? "[transform:translateY(-10px)_scale(1.02)]" : "[transform:translateY(-10px)]"))}
                >
                  <div className="overflow-hidden rounded-[15px]">
                    <img className="w-full h-[389px] rounded-[15px] object-cover [transition:all_0.35s]" src={g.image} alt={g.name} />
                  </div>

                  {/* info box pulled 70px up over the photo; 30px right gap shows the photo corner */}
                  <div className="relative z-[1] mt-[-70px] pr-[30px]">
                    {/* slanted accent peeking above the box: blue, orange when active */}
                    <span
                      aria-hidden
                      className={cx(
                        "absolute bottom-[30px] left-[30px] right-[50px] min-h-[152px] [transition:all_0.35s]",
                        accentMask,
                        on ? "bg-orange" : "bg-blue group-hover/guide:bg-orange"
                      )}
                    />

                    {/* social icons: hidden until hover (shown on the active card), lifting into a white pill */}
                    <div
                      className={cx(
                        "absolute bottom-full left-[40px] mb-[-65px] z-[2] p-[10px] rounded-[30px] bg-white [transition:all_0.35s]",
                        on ? "opacity-100 [transform:none]" : "opacity-0 [transform:translateY(30px)] group-hover/guide:opacity-100 group-hover/guide:[transform:none]"
                      )}
                    >
                      <div
                        className={cx(
                          "relative z-[-1] [transition:all_0.35s]",
                          on ? "[transform:none]" : "[transform:translateY(30px)] group-hover/guide:[transform:none]"
                        )}
                      >
                        {socials.map((s) => (
                          <a
                            key={s.label}
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={i < index || i >= index + n ? -1 : undefined}
                            aria-label={`Contact Madras Modern Tourism on ${s.label}`}
                            className="flex items-center justify-center w-[36px] h-[36px] mb-[5px] rounded-[50%] bg-[#f2f5f9] text-navy text-[14px] [transition:all_0.35s] hover:bg-orange hover:text-white"
                          >
                            <i className={s.icon} />
                          </a>
                        ))}
                      </div>
                    </div>

                    <div
                      className={cx(
                        "relative flex items-end w-full min-h-[159px] overflow-hidden pt-[40px] pr-[10px] pb-[20px] pl-[25px] rounded-[0_20px_20px_20px]",
                        "[box-shadow:0_4px_25px_rgba(0,0,0,0.06)] [transition:all_0.35s]",
                        boxMask,
                        on ? "bg-blue" : "bg-[#f2f5f9] group-hover/guide:bg-blue"
                      )}
                    >
                      <div>
                        <h4 className={cx("text-[18px] leading-[21.6px] [transition:all_0.35s]", on ? "text-white" : "group-hover/guide:text-white")}>{g.name}</h4>
                        <span className={cx("block text-[14px] font-medium leading-[28.8px] [transition:all_0.35s]", on ? "text-white" : "text-body group-hover/guide:text-white")}>{g.role}</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
