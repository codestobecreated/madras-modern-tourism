"use client";

import { useEffect, useState } from "react";
import { sendEnquiry } from "../../lib/enquiry";
import { contact } from "./data";
import { cx } from "./ui";

const waNumber = contact.phone.replace(/\D/g, "");
const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent("Hi Madras Modern Tourism, I'd like to know more about your tour packages.")}`;

// Icon tab stuck to the right edge; on hover / keyboard focus it slides its label out to the left.
const edgeTab =
  "group/tab relative isolate inline-flex items-center h-[48px] px-[14px] rounded-[12px_0_0_12px] !text-white text-[14px] font-semibold leading-none whitespace-nowrap [border:0] cursor-pointer [transition:background_0.3s_ease] [box-shadow:0_8px_20px_rgba(16,26,44,0.18)] max767:h-[42px] max767:px-[11px]";
const tabIcon = "inline-flex justify-center w-[20px] text-[20px] max767:w-[18px] max767:text-[18px]";
// Two staggered rings per tab so the waves keep coming, like ripples on water.
function Ripple({ rgb, delay = 0 }: { rgb: string; delay?: number }) {
  const ring = "absolute inset-0 -z-[1] rounded-[inherit] pointer-events-none [animation:mmt-ripple_2.4s_ease-out_infinite] motion-reduce:hidden";
  return (
    <>
      <span aria-hidden className={ring} style={{ "--ripple": rgb, animationDelay: `${delay}s` } as React.CSSProperties} />
      <span aria-hidden className={ring} style={{ "--ripple": rgb, animationDelay: `${delay + 1.2}s` } as React.CSSProperties} />
    </>
  );
}

const tabLabel =
  "max-w-0 overflow-hidden opacity-0 [transition:max-width_0.35s_ease,margin_0.35s_ease,opacity_0.25s_ease] group-hover/tab:max-w-[120px] group-hover/tab:ml-[10px] group-hover/tab:opacity-100 group-focus-visible/tab:max-w-[120px] group-focus-visible/tab:ml-[10px] group-focus-visible/tab:opacity-100";

const field =
  "w-full px-[14px] py-[10px] rounded-[10px] border border-solid border-line bg-white text-navy text-[14px] outline-none focus:border-blue";

/**
 * Right-side floating actions on every page: "WhatsApp" and "Feedback" edge tabs. WhatsApp opens a chat,
 * Feedback opens a small rating + message panel. Submitting is a dummy for now.
 */
export default function FloatingActions() {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    if (sent) {
      setSent(false);
      setRating(0);
    }
  };

  return (
    <>
      <div className="fixed right-0 top-[50%] z-[60] flex flex-col items-end gap-[16px] [transform:translateY(-50%)]">
        <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" title="WhatsApp" className={cx(edgeTab, "bg-[#25d366] hover:bg-[#1da851]")}>
          <Ripple rgb="37 211 102" />
          <span className={tabIcon}><i className="fa-brands fa-whatsapp" /></span>
          <span className={tabLabel}>WhatsApp</span>
        </a>
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" title="Feedback" className={cx(edgeTab, "bg-blue hover:bg-orange")}>
          <Ripple rgb="1 95 201" delay={0.6} />
          <span className={tabIcon}><i className="fa-regular fa-comment-dots" /></span>
          <span className={tabLabel}>Feedback</span>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-end p-[16px] bg-[rgba(10,16,28,0.45)]" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[380px] p-[26px] rounded-[20px] bg-white [box-shadow:0_20px_50px_rgba(16,26,44,0.25)] max767:max-w-none"
          >
            <button type="button" onClick={close} aria-label="Close feedback" className="absolute top-[14px] right-[14px] inline-flex items-center justify-center w-[34px] h-[34px] rounded-[50%] bg-soft text-navy [border:0] cursor-pointer hover:bg-orange hover:text-white">
              <i className="fa-solid fa-xmark" />
            </button>

            {sent ? (
              <div className="py-[20px] text-center">
                <span className="inline-flex items-center justify-center w-[64px] h-[64px] rounded-[50%] bg-cream text-orange text-[30px]"><i className="fa-solid fa-heart" /></span>
                <h3 id="feedback-title" className="mt-[16px] text-[22px]">Thank you!</h3>
                <p className="mt-[6px] text-[14px]">Your feedback helps us plan better trips.</p>
                <button type="button" onClick={close} className="mt-[18px] h-[42px] px-[24px] rounded-[30px] bg-blue text-white font-semibold [border:0] cursor-pointer hover:bg-orange">Close</button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendEnquiry("feedback", { rating, ...Object.fromEntries(new FormData(e.currentTarget)) });
                  setSent(true);
                }}
              >
                <h3 id="feedback-title" className="pr-[40px] text-[22px]">Share your feedback</h3>
                <p className="mt-[4px] text-[14px]">How was your experience with us?</p>

                <div className="mt-[14px] flex gap-[6px]" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={rating === n}
                      aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      onClick={() => setRating(n)}
                      className={cx("text-[26px] bg-transparent [border:0] p-0 cursor-pointer [transition:transform_0.2s_ease] hover:[transform:scale(1.15)]", n <= rating ? "text-orange" : "text-[#cfd6e1]")}
                    >
                      <i className="fa-solid fa-star" />
                    </button>
                  ))}
                </div>

                <div className="mt-[16px] grid gap-[10px]">
                  <input className={field} name="name" placeholder="Your name" autoComplete="name" />
                  <input className={field} name="contact" placeholder="Email or phone (optional)" />
                  <textarea className={cx(field, "min-h-[100px] resize-y")} name="message" placeholder="Tell us what you liked or what we can improve" required />
                </div>

                <button type="submit" disabled={!rating} className="mt-[16px] w-full h-[46px] rounded-[30px] bg-blue text-white font-semibold [border:0] cursor-pointer hover:bg-orange disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue">
                  Send feedback
                </button>
                {!rating && <p className="mt-[8px] text-center text-[12px]">Pick a star rating to send.</p>}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
