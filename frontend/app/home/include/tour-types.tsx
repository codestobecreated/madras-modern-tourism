import Link from "next/link";
import { services } from "./services";
import { Heading, btnBlue, cx } from "./ui";

// Cards are <a>s: in the design `.mmt a { transition: color }` beat both the card's and the reveal's
// transition, so the card keeps its own transition and reveals without easing.
const typeReveal =
  "js-reveal opacity-0 [transform:translateY(40px)] [&.in]:opacity-100 [&.in]:[transform:none] motion-reduce:opacity-100 motion-reduce:[transform:none]";

/** Home "Service" section: one card per travel service, each opening its own page and form. */
export default function TourTypes() {
  return (
    <section className="pt-[24px] pb-0 max1024:pt-[20px] max767:pt-[16px]">
      <div className="w-full max-w-[1402px] mx-auto px-[16px]">
        <div
          className={cx(
            "relative max-w-[1370px] mx-auto pt-[24px] px-[80px] pb-[50px] overflow-hidden rounded-[24px]",
            "[background:#f1f5fb_url(/images/home/tour-types/types-city.webp)_center/cover_no-repeat]",
            "max1280:pt-[24px] max1280:px-[40px] max1280:pb-[44px] max767:pt-[20px] max767:px-[16px] max767:pb-[36px]"
          )}
        >
          <svg className="absolute inset-0 w-full h-[60%] pointer-events-none" viewBox="0 0 900 300" fill="none" aria-hidden="true">
            <path d="M-20 180 C 80 60, 160 260, 260 150 S 380 20, 420 90" stroke="#c5cfdd" strokeWidth="2" strokeDasharray="8 8" />
            <path d="M560 10 C 640 120, 760 20, 800 110 S 880 220, 940 160" stroke="#c5cfdd" strokeWidth="2" strokeDasharray="8 8" />
            <circle cx="820" cy="80" r="34" stroke="#c5cfdd" strokeWidth="2" strokeDasharray="6 6" />
          </svg>
          <Heading
            className="relative mb-[36px]"
            tag="Services"
            title={<>Every Travel Essential,<br />Taken Care Of</>}
            text="At Madras Modern Tourism, we bring essential travel services together to make planning your next trip simpler, smoother and more convenient."
            center
          />
          <div className="relative grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[24px] max1024:grid-cols-2 max767:grid-cols-1 max767:gap-[16px]">
            {services.slice(0, 4).map((s, i) => (
              <Link
                href={`/services/${s.slug}`}
                key={s.slug}
                className={cx(
                  "group/svc relative flex flex-col overflow-hidden p-[26px_22px_22px] rounded-[20px] border border-solid border-[#dfe5ee] bg-white text-left",
                  "[transition:background_0.35s_ease,border-color_0.35s_ease,box-shadow_0.35s_ease,transform_0.35s_ease]",
                  "hover:bg-blue hover:border-blue hover:[transform:translateY(-6px)] hover:[box-shadow:0_20px_40px_rgba(1,95,201,0.25)]",
                  typeReveal
                )}
              >
                <span className="absolute top-[14px] right-[18px] text-[44px] font-extrabold leading-none text-[#eef2f8] [transition:color_0.35s_ease] group-hover/svc:text-white/15" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative inline-flex items-center justify-center w-[62px] h-[62px] rounded-[18px] bg-cream text-orange text-[28px] [transition:all_0.35s_ease] group-hover/svc:bg-white group-hover/svc:[transform:rotate(-6deg)]">
                  <i className={s.icon} />
                </span>
                <h4 className="relative mt-[18px] text-[20px] leading-[1.3] [transition:color_0.35s_ease] group-hover/svc:text-white">{s.title}</h4>
                <p className="relative mt-[8px] text-[14px] font-medium leading-[1.6] [transition:color_0.35s_ease] group-hover/svc:text-white/85">{s.short}</p>
                <ul className="relative mt-[14px] grid gap-[6px]">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-[8px] text-navy text-[13px] font-semibold [transition:color_0.35s_ease] group-hover/svc:text-white">
                      <i className="fa-solid fa-check text-[11px] text-orange group-hover/svc:text-white" /> {p}
                    </li>
                  ))}
                </ul>
                <span className="relative mt-auto pt-[18px] inline-flex items-center gap-[8px] text-blue text-[14px] font-bold [transition:color_0.35s_ease] group-hover/svc:text-white">
                  Enquire now <i className="fa-solid fa-arrow-right text-[11px] [transition:transform_0.35s_ease] group-hover/svc:[transform:translateX(4px)]" />
                </span>
              </Link>
            ))}
          </div>
          <div className="relative mt-[34px] text-center">
            <Link href="/services" className={btnBlue}>
              View all services <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
